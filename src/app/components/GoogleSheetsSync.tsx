import { useState } from "react";
import { Sheet, Link, Download, Upload, CheckCircle2, AlertCircle, ChevronDown, ChevronUp, Copy, Check } from "lucide-react";
import type { Participant } from "./types";
import { AVATAR_COLORS } from "./mockData";

type SyncStatus = "idle" | "loading" | "success" | "error";

type Props = {
  participants: Participant[];
  onImport: (participants: Participant[]) => void;
};

const APPS_SCRIPT_CODE = `// Cole este código no Apps Script da sua planilha
// (Extensões → Apps Script → cole e publique como App da Web)

function doGet() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  const data = sheet.getDataRange().getValues();
  if (data.length <= 1) {
    return ContentService
      .createTextOutput(JSON.stringify([]))
      .setMimeType(ContentService.MimeType.JSON);
  }
  const rows = data.slice(1).map(row => ({
    name: row[0] || "",
    phone: row[1] || "",
    email: row[2] || "",
    position: row[3] || ""
  })).filter(r => r.name);
  return ContentService
    .createTextOutput(JSON.stringify(rows))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  const participants = JSON.parse(e.postData.contents);

  // Garante cabeçalho
  sheet.getRange(1, 1, 1, 4).setValues([["Nome", "Telefone", "Email", "Posição"]]);

  // Limpa dados antigos (mantém cabeçalho)
  const lastRow = sheet.getLastRow();
  if (lastRow > 1) sheet.getRange(2, 1, lastRow - 1, 4).clearContent();

  // Escreve participantes
  if (participants.length > 0) {
    const rows = participants.map((p, i) => [p.name, p.phone, p.email, i + 1]);
    sheet.getRange(2, 1, rows.length, 4).setValues(rows);
  }

  return ContentService
    .createTextOutput(JSON.stringify({ success: true, count: participants.length }))
    .setMimeType(ContentService.MimeType.JSON);
}`;

export function GoogleSheetsSync({ participants, onImport }: Props) {
  const [open, setOpen] = useState(false);
  const [scriptUrl, setScriptUrl] = useState(() => localStorage.getItem("gs_script_url") || "");
  const [importStatus, setImportStatus] = useState<SyncStatus>("idle");
  const [exportStatus, setExportStatus] = useState<SyncStatus>("idle");
  const [importMsg, setImportMsg] = useState("");
  const [exportMsg, setExportMsg] = useState("");
  const [showCode, setShowCode] = useState(false);
  const [codeCopied, setCodeCopied] = useState(false);
  const [showSteps, setShowSteps] = useState(false);

  function saveUrl(url: string) {
    setScriptUrl(url);
    localStorage.setItem("gs_script_url", url);
  }

  async function handleImport() {
    if (!scriptUrl.trim()) { setImportMsg("Cole a URL do Apps Script primeiro."); setImportStatus("error"); return; }
    setImportStatus("loading");
    setImportMsg("");
    try {
      const res = await fetch(scriptUrl);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data: { name: string; phone: string; email: string; position: string | number }[] = await res.json();
      if (!Array.isArray(data)) throw new Error("Resposta inesperada da planilha.");
      const imported: Participant[] = data
        .filter(r => r.name?.trim())
        .map((r, i) => ({
          id: `gs-${Date.now()}-${i}`,
          name: String(r.name).trim(),
          phone: String(r.phone || "").trim(),
          email: String(r.email || "").trim(),
          position: Number(r.position) || i + 1,
          joinedAt: new Date().toISOString().split("T")[0],
          avatarColor: AVATAR_COLORS[i % AVATAR_COLORS.length],
        }));
      onImport(imported);
      setImportStatus("success");
      setImportMsg(`${imported.length} participante${imported.length !== 1 ? "s" : ""} importado${imported.length !== 1 ? "s" : ""} com sucesso!`);
    } catch (e: unknown) {
      setImportStatus("error");
      const msg = e instanceof Error ? e.message : "Erro desconhecido";
      setImportMsg(`Erro ao importar: ${msg}`);
    }
  }

  async function handleExport() {
    if (!scriptUrl.trim()) { setExportMsg("Cole a URL do Apps Script primeiro."); setExportStatus("error"); return; }
    setExportStatus("loading");
    setExportMsg("");
    const payload = participants.map((p, i) => ({
      name: p.name,
      phone: p.phone,
      email: p.email,
      position: i + 1,
    }));
    try {
      const res = await fetch(scriptUrl, {
        method: "POST",
        body: JSON.stringify(payload),
        headers: { "Content-Type": "text/plain" },
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (!data.success) throw new Error("Planilha retornou erro.");
      setExportStatus("success");
      setExportMsg(`${participants.length} participante${participants.length !== 1 ? "s" : ""} exportado${participants.length !== 1 ? "s" : ""} para a planilha!`);
    } catch (e: unknown) {
      setExportStatus("error");
      const msg = e instanceof Error ? e.message : "Erro desconhecido";
      setExportMsg(`Erro ao exportar: ${msg}`);
    }
  }

  function copyCode() {
    navigator.clipboard.writeText(APPS_SCRIPT_CODE);
    setCodeCopied(true);
    setTimeout(() => setCodeCopied(false), 2000);
  }

  const connected = !!scriptUrl.trim();

  return (
    <div className="rounded-2xl border overflow-hidden" style={{ borderColor: "rgba(28,26,23,0.1)" }}>
      {/* Header toggle */}
      <button
        onClick={() => setOpen(v => !v)}
        className="w-full flex items-center gap-3 px-4 py-3.5 bg-white"
        style={{ WebkitTapHighlightColor: "transparent" }}
      >
        <div className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: "#e8f4ee" }}>
          <Sheet size={16} style={{ color: "#1a6b4a" }} />
        </div>
        <div className="flex-1 text-left">
          <p className="text-sm font-medium text-foreground">Google Sheets</p>
          <p className="text-xs" style={{ color: connected ? "#1a6b4a" : "#6b6455" }}>
            {connected ? "Planilha conectada" : "Conectar planilha"}
          </p>
        </div>
        {connected && <div className="w-2 h-2 rounded-full bg-green-500 flex-shrink-0" />}
        {open ? <ChevronUp size={16} style={{ color: "#6b6455" }} /> : <ChevronDown size={16} style={{ color: "#6b6455" }} />}
      </button>

      {open && (
        <div className="border-t px-4 py-4 bg-white space-y-4" style={{ borderColor: "rgba(28,26,23,0.08)" }}>

          {/* URL input */}
          <div>
            <label className="block text-xs mb-1.5 font-medium" style={{ color: "#6b6455" }}>
              URL do Apps Script
            </label>
            <div className="flex gap-2">
              <input
                className="flex-1 rounded-xl px-3 border outline-none min-w-0"
                style={{ background: "#f7f4ef", borderColor: "rgba(28,26,23,0.15)", fontSize: "14px", height: "44px" }}
                placeholder="https://script.google.com/macros/s/..."
                value={scriptUrl}
                onChange={e => saveUrl(e.target.value)}
              />
              {connected && (
                <div className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: "#e8f4ee" }}>
                  <Link size={15} style={{ color: "#1a6b4a" }} />
                </div>
              )}
            </div>
          </div>

          {/* Import / Export buttons */}
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={handleImport}
              disabled={importStatus === "loading"}
              className="flex items-center justify-center gap-2 rounded-xl text-sm font-medium active:scale-95 disabled:opacity-60"
              style={{ background: "#e8f4ee", color: "#1a6b4a", minHeight: "48px", WebkitTapHighlightColor: "transparent" }}
            >
              <Download size={15} />
              {importStatus === "loading" ? "Importando..." : "Importar"}
            </button>
            <button
              onClick={handleExport}
              disabled={exportStatus === "loading" || participants.length === 0}
              className="flex items-center justify-center gap-2 rounded-xl text-white text-sm font-medium active:scale-95 disabled:opacity-60"
              style={{ background: "#1a6b4a", minHeight: "48px", WebkitTapHighlightColor: "transparent" }}
            >
              <Upload size={15} />
              {exportStatus === "loading" ? "Exportando..." : "Exportar"}
            </button>
          </div>

          {/* Status messages */}
          {importMsg && (
            <div className="flex items-start gap-2 rounded-xl px-3 py-2.5 text-sm"
              style={{ background: importStatus === "success" ? "#e8f4ee" : "#fdf0ee", color: importStatus === "success" ? "#1a6b4a" : "#c0392b" }}>
              {importStatus === "success" ? <CheckCircle2 size={15} className="flex-shrink-0 mt-0.5" /> : <AlertCircle size={15} className="flex-shrink-0 mt-0.5" />}
              {importMsg}
            </div>
          )}
          {exportMsg && (
            <div className="flex items-start gap-2 rounded-xl px-3 py-2.5 text-sm"
              style={{ background: exportStatus === "success" ? "#e8f4ee" : "#fdf0ee", color: exportStatus === "success" ? "#1a6b4a" : "#c0392b" }}>
              {exportStatus === "success" ? <CheckCircle2 size={15} className="flex-shrink-0 mt-0.5" /> : <AlertCircle size={15} className="flex-shrink-0 mt-0.5" />}
              {exportMsg}
            </div>
          )}

          {/* Setup guide */}
          <div className="rounded-xl overflow-hidden border" style={{ borderColor: "rgba(28,26,23,0.1)" }}>
            <button
              onClick={() => setShowSteps(v => !v)}
              className="w-full flex items-center justify-between px-3 py-2.5 text-sm font-medium"
              style={{ background: "#f7f4ef", color: "#1c1a17", WebkitTapHighlightColor: "transparent" }}
            >
              <span>Como configurar?</span>
              {showSteps ? <ChevronUp size={14} style={{ color: "#6b6455" }} /> : <ChevronDown size={14} style={{ color: "#6b6455" }} />}
            </button>
            {showSteps && (
              <div className="px-3 py-3 space-y-3" style={{ background: "#fafaf8" }}>
                <ol className="space-y-2">
                  {[
                    "Abra sua planilha no Google Sheets",
                    'Clique em "Extensões" → "Apps Script"',
                    "Apague o código existente e cole o código abaixo",
                    'Clique em "Implantar" → "Novo implantação"',
                    'Tipo: "App da Web" · Acesso: "Qualquer pessoa"',
                    'Autorize e copie a URL gerada',
                    "Cole a URL no campo acima",
                  ].map((step, i) => (
                    <li key={i} className="flex gap-2.5 text-xs" style={{ color: "#1c1a17" }}>
                      <span
                        className="w-4 h-4 rounded-full flex items-center justify-center text-white flex-shrink-0 mt-0.5"
                        style={{ background: "#1a6b4a", fontSize: "9px" }}
                      >
                        {i + 1}
                      </span>
                      {step}
                    </li>
                  ))}
                </ol>

                <p className="text-xs pt-1 pb-0.5 font-medium" style={{ color: "#6b6455" }}>
                  Formato esperado na planilha:
                </p>
                <div className="rounded-lg overflow-hidden border text-xs" style={{ borderColor: "rgba(28,26,23,0.12)" }}>
                  <div className="grid" style={{ gridTemplateColumns: "repeat(4, 1fr)", background: "#ede9e2" }}>
                    {["Nome", "Telefone", "Email", "Posição"].map(h => (
                      <div key={h} className="px-2 py-1 font-medium" style={{ color: "#1c1a17" }}>{h}</div>
                    ))}
                  </div>
                  <div className="grid" style={{ gridTemplateColumns: "repeat(4, 1fr)" }}>
                    {["Ana Lima", "(11) 99100-2233", "ana@email.com", "1"].map((v, i) => (
                      <div key={i} className="px-2 py-1" style={{ color: "#6b6455" }}>{v}</div>
                    ))}
                  </div>
                </div>

                <button
                  onClick={() => setShowCode(v => !v)}
                  className="w-full flex items-center justify-between text-xs px-3 py-2 rounded-xl border"
                  style={{ borderColor: "rgba(28,26,23,0.1)", color: "#1a6b4a", background: "white", WebkitTapHighlightColor: "transparent" }}
                >
                  <span>Ver código do Apps Script</span>
                  {showCode ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                </button>

                {showCode && (
                  <div className="relative">
                    <pre
                      className="rounded-xl p-3 text-xs overflow-x-auto"
                      style={{ background: "#1c1a17", color: "#d4f0e0", fontFamily: "'JetBrains Mono', monospace", fontSize: "10px", lineHeight: 1.6 }}
                    >
                      {APPS_SCRIPT_CODE}
                    </pre>
                    <button
                      onClick={copyCode}
                      className="absolute top-2 right-2 flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs"
                      style={{ background: codeCopied ? "#1a6b4a" : "rgba(255,255,255,0.1)", color: "white", WebkitTapHighlightColor: "transparent" }}
                    >
                      {codeCopied ? <Check size={11} /> : <Copy size={11} />}
                      {codeCopied ? "Copiado!" : "Copiar"}
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
