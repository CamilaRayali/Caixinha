import { useState, useRef } from "react";
import { Shuffle, ListOrdered, Trophy, ChevronDown } from "lucide-react";
import type { Participant, Round } from "./types";

type Props = {
  participants: Participant[];
  rounds: Round[];
  monthlyAmount: number;
  onDrawComplete: (round: Round) => void;
};

const MONTHS = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];

export function Draw({ participants, rounds, monthlyAmount, onDrawComplete }: Props) {
  const [isAnimating, setIsAnimating] = useState(false);
  const [currentNameIdx, setCurrentNameIdx] = useState<number | null>(null);
  const [winner, setWinner] = useState<Participant | null>(null);
  const [drawType, setDrawType] = useState<"sorteo" | "order">("sorteo");
  const [selectedWinnerId, setSelectedWinnerId] = useState("");
  const [showOrderSelect, setShowOrderSelect] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const pendingRound = rounds.find(r => r.completedAt === null);
  const completedIds = rounds.filter(r => r.winnerId !== null).map(r => r.winnerId!);
  const eligibleParticipants = participants.filter(p => !completedIds.includes(p.id));

  function runDraw() {
    if (isAnimating || !pendingRound || eligibleParticipants.length === 0) return;
    setWinner(null);
    setIsAnimating(true);

    let ticks = 0;
    const totalTicks = 25 + Math.floor(Math.random() * 15);
    intervalRef.current = setInterval(() => {
      ticks++;
      setCurrentNameIdx(Math.floor(Math.random() * eligibleParticipants.length));
      if (ticks >= totalTicks) {
        clearInterval(intervalRef.current!);
        const winnerIdx = Math.floor(Math.random() * eligibleParticipants.length);
        const w = eligibleParticipants[winnerIdx];
        setCurrentNameIdx(winnerIdx);
        setWinner(w);
        setIsAnimating(false);
        const paidCount = participants.length;
        onDrawComplete({
          ...pendingRound,
          winnerId: w.id,
          totalCollected: paidCount * monthlyAmount,
          completedAt: new Date().toISOString().split("T")[0],
          drawType: "sorteo",
        });
      }
    }, 80);
  }

  function confirmOrder() {
    if (!pendingRound || !selectedWinnerId) return;
    const w = participants.find(p => p.id === selectedWinnerId)!;
    setWinner(w);
    onDrawComplete({
      ...pendingRound,
      winnerId: w.id,
      totalCollected: participants.length * monthlyAmount,
      completedAt: new Date().toISOString().split("T")[0],
      drawType: "order",
    });
    setSelectedWinnerId("");
    setShowOrderSelect(false);
  }

  const displayParticipant = currentNameIdx !== null ? eligibleParticipants[currentNameIdx] : null;

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-foreground" style={{ fontFamily: "'Lora', serif" }}>Sorteio & Contemplação</h2>
        <p className="text-sm mt-0.5" style={{ color: "#6b6455" }}>
          {eligibleParticipants.length} participante{eligibleParticipants.length !== 1 ? "s" : ""} ainda não contemplado{eligibleParticipants.length !== 1 ? "s" : ""}
        </p>
      </div>

      {!pendingRound ? (
        <div className="text-center py-12 bg-white rounded-2xl border" style={{ borderColor: "rgba(28,26,23,0.1)" }}>
          <Trophy size={40} className="mx-auto mb-3" style={{ color: "#d4a843" }} />
          <p className="text-foreground">Todas as rodadas concluídas!</p>
          <p className="text-sm mt-1" style={{ color: "#6b6455" }}>O ciclo da caixinha foi finalizado com sucesso. 🎉</p>
        </div>
      ) : (
        <>
          {/* Mode selector */}
          <div className="flex gap-2">
            <button
              onClick={() => setDrawType("sorteo")}
              className="flex-1 flex items-center justify-center gap-2 rounded-xl border text-sm font-medium transition-all active:scale-95"
              style={{ minHeight: "52px", WebkitTapHighlightColor: "transparent" }}
              style={{
                background: drawType === "sorteo" ? "#1a6b4a" : "white",
                color: drawType === "sorteo" ? "white" : "#6b6455",
                borderColor: drawType === "sorteo" ? "#1a6b4a" : "rgba(28,26,23,0.1)",
              }}
            >
              <Shuffle size={16} /> Sortear aleatório
            </button>
            <button
              onClick={() => setDrawType("order")}
              className="flex-1 flex items-center justify-center gap-2 rounded-xl border text-sm font-medium transition-all active:scale-95"
              style={{ minHeight: "52px", WebkitTapHighlightColor: "transparent" }}
              style={{
                background: drawType === "order" ? "#1a6b4a" : "white",
                color: drawType === "order" ? "white" : "#6b6455",
                borderColor: drawType === "order" ? "#1a6b4a" : "rgba(28,26,23,0.1)",
              }}
            >
              <ListOrdered size={16} /> Ordem definida
            </button>
          </div>

          {/* Draw card */}
          <div className="bg-white rounded-2xl p-6 border text-center" style={{ borderColor: "rgba(28,26,23,0.1)" }}>
            <p className="text-sm mb-2" style={{ color: "#6b6455" }}>
              Rodada {pendingRound.number} · {MONTHS[pendingRound.month - 1]} {pendingRound.year}
            </p>
            <p className="text-sm mb-6" style={{ color: "#6b6455" }}>
              Prêmio: <span className="font-semibold" style={{ color: "#1a6b4a" }}>R$ {(participants.length * monthlyAmount).toLocaleString("pt-BR")}</span>
            </p>

            {drawType === "sorteo" ? (
              <>
                {/* Slot machine display */}
                <div
                  className="mx-auto mb-6 rounded-2xl flex flex-col items-center justify-center"
                  style={{
                    background: "linear-gradient(135deg, #1a6b4a, #0f4a33)",
                    width: "200px",
                    height: "120px",
                    position: "relative",
                    overflow: "hidden",
                  }}
                >
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    {isAnimating && displayParticipant ? (
                      <p className="text-white text-xl font-semibold" style={{ fontFamily: "'Lora', serif" }}>
                        {displayParticipant.name.split(" ")[0]}
                      </p>
                    ) : winner ? (
                      <div className="text-center">
                        <Trophy size={24} className="mx-auto mb-1" style={{ color: "#d4a843" }} />
                        <p className="text-white font-semibold" style={{ fontFamily: "'Lora', serif", fontSize: "1rem" }}>
                          {winner.name}
                        </p>
                      </div>
                    ) : (
                      <p style={{ color: "rgba(255,255,255,0.5)", fontSize: "0.85rem" }}>Clique para sortear</p>
                    )}
                  </div>
                </div>

                <button
                  onClick={runDraw}
                  disabled={isAnimating || eligibleParticipants.length === 0}
                  className="px-8 rounded-xl text-white font-medium transition-all active:scale-95 disabled:opacity-50"
                  style={{ background: isAnimating ? "#6b6455" : "#1a6b4a", minHeight: "52px", WebkitTapHighlightColor: "transparent" }}
                >
                  {isAnimating ? "Sorteando..." : winner ? "Sortear novamente" : "🎲 Iniciar sorteio"}
                </button>
              </>
            ) : (
              <div className="space-y-4">
                <div className="relative">
                  <button
                    onClick={() => setShowOrderSelect(v => !v)}
                    className="w-full flex items-center justify-between px-4 py-3 rounded-xl border text-sm"
                    style={{ background: "#f7f4ef", borderColor: "rgba(28,26,23,0.15)" }}
                  >
                    <span style={{ color: selectedWinnerId ? "#1c1a17" : "#6b6455" }}>
                      {selectedWinnerId ? participants.find(p => p.id === selectedWinnerId)?.name : "Selecione quem vai receber..."}
                    </span>
                    <ChevronDown size={16} style={{ color: "#6b6455" }} />
                  </button>
                  {showOrderSelect && (
                    <div
                      className="absolute top-full left-0 right-0 mt-1 bg-white border rounded-xl shadow-lg z-10 overflow-hidden"
                      style={{ borderColor: "rgba(28,26,23,0.1)" }}
                    >
                      {eligibleParticipants.map(p => (
                        <button
                          key={p.id}
                          onClick={() => { setSelectedWinnerId(p.id); setShowOrderSelect(false); }}
                          className="w-full flex items-center gap-3 px-4 text-left text-sm active:bg-muted"
                          style={{ minHeight: "48px", WebkitTapHighlightColor: "transparent" }}
                        >
                          <div className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs" style={{ background: p.avatarColor }}>
                            {p.name.charAt(0)}
                          </div>
                          {p.name}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                <button
                  onClick={confirmOrder}
                  disabled={!selectedWinnerId}
                  className="px-8 rounded-xl text-white font-medium transition-all active:scale-95 disabled:opacity-50"
                  style={{ background: "#1a6b4a", minHeight: "52px", WebkitTapHighlightColor: "transparent" }}
                >
                  ✓ Confirmar contemplada
                </button>
              </div>
            )}

            {winner && (
              <div className="mt-4 p-3 rounded-xl text-sm" style={{ background: "#e8f4ee", color: "#1a6b4a" }}>
                🎉 <strong>{winner.name}</strong> foi contemplada nesta rodada!
              </div>
            )}
          </div>

          {/* Eligible participants */}
          <div className="bg-white rounded-2xl p-4 border" style={{ borderColor: "rgba(28,26,23,0.1)" }}>
            <p className="text-sm mb-3 font-medium text-foreground">Participantes elegíveis</p>
            <div className="flex flex-wrap gap-2">
              {eligibleParticipants.map(p => (
                <div key={p.id} className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs" style={{ background: "#f7f4ef" }}>
                  <div className="w-4 h-4 rounded-full" style={{ background: p.avatarColor }} />
                  <span style={{ color: "#1c1a17" }}>{p.name.split(" ")[0]}</span>
                </div>
              ))}
              {eligibleParticipants.length === 0 && (
                <p className="text-sm" style={{ color: "#6b6455" }}>Todos foram contemplados.</p>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
