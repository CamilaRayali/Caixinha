import { useState } from "react";
import { UserPlus, Phone, Mail, GripVertical, Trash2, Check, X, Pencil } from "lucide-react";
import type { Participant } from "./types";
import { AVATAR_COLORS } from "./mockData";
import { GoogleSheetsSync } from "./GoogleSheetsSync";

type Props = {
  participants: Participant[];
  onAdd: (p: Participant) => void;
  onRemove: (id: string) => void;
  onEdit: (p: Participant) => void;
  onImport: (participants: Participant[]) => void;
};

type FormState = { name: string; phone: string; email: string };

function ParticipantForm({
  title,
  initial,
  onSave,
  onCancel,
  saveLabel,
}: {
  title: string;
  initial: FormState;
  onSave: (f: FormState) => string | null;
  onCancel: () => void;
  saveLabel: string;
}) {
  const [form, setForm] = useState<FormState>(initial);
  const [error, setError] = useState("");

  function handleSave() {
    const err = onSave(form);
    if (err) setError(err);
  }

  return (
    <div className="bg-white rounded-2xl p-5 border" style={{ borderColor: "#1a6b4a", borderWidth: "1.5px" }}>
      <h3 className="mb-4 text-foreground" style={{ fontFamily: "'Lora', serif" }}>{title}</h3>
      <div className="space-y-3">
        <div>
          <label className="block text-sm mb-1" style={{ color: "#6b6455" }}>Nome completo *</label>
          <input
            className="w-full rounded-xl px-3 border outline-none"
            style={{ background: "#f7f4ef", borderColor: "rgba(28,26,23,0.15)", fontSize: "16px", height: "44px" }}
            placeholder="Ex: Maria Santos"
            value={form.name}
            onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
          />
        </div>
        <div>
          <label className="block text-sm mb-1" style={{ color: "#6b6455" }}>Telefone</label>
          <input
            className="w-full rounded-xl px-3 border outline-none"
            style={{ background: "#f7f4ef", borderColor: "rgba(28,26,23,0.15)", fontSize: "16px", height: "44px" }}
            placeholder="(11) 99999-0000"
            type="tel"
            value={form.phone}
            onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
          />
        </div>
        <div>
          <label className="block text-sm mb-1" style={{ color: "#6b6455" }}>E-mail</label>
          <input
            className="w-full rounded-xl px-3 border outline-none"
            style={{ background: "#f7f4ef", borderColor: "rgba(28,26,23,0.15)", fontSize: "16px", height: "44px" }}
            placeholder="email@exemplo.com"
            type="email"
            value={form.email}
            onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
          />
        </div>
        {error && <p className="text-sm" style={{ color: "#c0392b" }}>{error}</p>}
        <div className="flex gap-2 pt-1">
          <button
            onClick={handleSave}
            className="flex items-center gap-2 px-5 rounded-xl text-white text-sm"
            style={{ background: "#1a6b4a", minHeight: "48px", WebkitTapHighlightColor: "transparent" }}
          >
            <Check size={15} /> {saveLabel}
          </button>
          <button
            onClick={onCancel}
            className="flex items-center gap-2 px-5 rounded-xl text-sm border"
            style={{ borderColor: "rgba(28,26,23,0.15)", color: "#6b6455", minHeight: "48px", WebkitTapHighlightColor: "transparent" }}
          >
            <X size={15} /> Cancelar
          </button>
        </div>
      </div>
    </div>
  );
}

export function Participants({ participants, onAdd, onRemove, onEdit, onImport }: Props) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  function handleAdd(form: FormState): string | null {
    if (!form.name.trim()) return "Nome é obrigatório.";
    const newP: Participant = {
      id: `p-${Date.now()}`,
      name: form.name.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
      position: participants.length + 1,
      joinedAt: new Date().toISOString().split("T")[0],
      avatarColor: AVATAR_COLORS[participants.length % AVATAR_COLORS.length],
    };
    onAdd(newP);
    setShowAddForm(false);
    return null;
  }

  function handleEdit(id: string, form: FormState): string | null {
    if (!form.name.trim()) return "Nome é obrigatório.";
    const original = participants.find(p => p.id === id)!;
    onEdit({ ...original, name: form.name.trim(), phone: form.phone.trim(), email: form.email.trim() });
    setEditingId(null);
    return null;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-foreground" style={{ fontFamily: "'Lora', serif" }}>Participantes</h2>
          <p className="text-sm mt-0.5" style={{ color: "#6b6455" }}>{participants.length} pessoas na caixinha</p>
        </div>
        <button
          onClick={() => { setShowAddForm(true); setEditingId(null); }}
          className="flex items-center gap-2 px-4 rounded-xl text-white text-sm active:opacity-80"
          style={{ background: "#1a6b4a", minHeight: "44px", WebkitTapHighlightColor: "transparent" }}
        >
          <UserPlus size={16} /> Convidar
        </button>
      </div>

      {showAddForm && (
        <ParticipantForm
          title="Nova participante"
          initial={{ name: "", phone: "", email: "" }}
          onSave={handleAdd}
          onCancel={() => setShowAddForm(false)}
          saveLabel="Adicionar"
        />
      )}

      <div className="space-y-2">
        {participants.map((p, idx) => {
          const isEditing = editingId === p.id;
          return (
            <div key={p.id}>
              {isEditing ? (
                <ParticipantForm
                  title={`Editar — ${p.name.split(" ")[0]}`}
                  initial={{ name: p.name, phone: p.phone, email: p.email }}
                  onSave={form => handleEdit(p.id, form)}
                  onCancel={() => setEditingId(null)}
                  saveLabel="Salvar"
                />
              ) : (
                <div
                  className="bg-white rounded-2xl px-4 py-3 border flex items-center gap-3"
                  style={{ borderColor: "rgba(28,26,23,0.1)" }}
                >
                  <GripVertical size={14} style={{ color: "#c5c0b8" }} className="cursor-grab flex-shrink-0" />

                  {/* Avatar */}
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center text-white text-sm font-semibold flex-shrink-0"
                    style={{ background: p.avatarColor }}
                  >
                    {p.name.charAt(0)}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-foreground font-medium truncate">{p.name}</p>
                    <div className="flex flex-col gap-0.5 mt-0.5">
                      {p.phone && (
                        <span className="flex items-center gap-1 text-xs" style={{ color: "#6b6455" }}>
                          <Phone size={10} /> {p.phone}
                        </span>
                      )}
                      {p.email && (
                        <span className="flex items-center gap-1 text-xs truncate" style={{ color: "#6b6455" }}>
                          <Mail size={10} /> {p.email}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-1 flex-shrink-0">
                    <div
                      className="w-6 h-6 rounded-full flex items-center justify-center text-white mr-1"
                      style={{ background: "#1a6b4a", fontSize: "11px" }}
                    >
                      {idx + 1}
                    </div>
                    <button
                      onClick={() => { setEditingId(p.id); setShowAddForm(false); }}
                      className="flex items-center justify-center rounded-xl"
                      style={{ color: "#1a6b4a", minWidth: "40px", minHeight: "40px", WebkitTapHighlightColor: "transparent" }}
                      title="Editar participante"
                    >
                      <Pencil size={15} />
                    </button>
                    <button
                      onClick={() => onRemove(p.id)}
                      className="flex items-center justify-center rounded-xl"
                      style={{ color: "#c0392b", minWidth: "40px", minHeight: "40px", WebkitTapHighlightColor: "transparent" }}
                      title="Remover participante"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Google Sheets sync */}
      <GoogleSheetsSync participants={participants} onImport={onImport} />

      {participants.length === 0 && !showAddForm && (
        <div className="text-center py-12 rounded-2xl border-2 border-dashed" style={{ borderColor: "rgba(28,26,23,0.12)" }}>
          <UserPlus size={32} className="mx-auto mb-2" style={{ color: "#c5c0b8" }} />
          <p style={{ color: "#6b6455" }}>Nenhum participante ainda.</p>
          <p className="text-sm mt-1" style={{ color: "#c5c0b8" }}>Clique em "Convidar" para começar.</p>
        </div>
      )}
    </div>
  );
}
