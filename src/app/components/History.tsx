import { Trophy, DollarSign, Calendar, CheckCircle2, Clock } from "lucide-react";
import type { Participant, Round, Payment } from "./types";

type Props = {
  participants: Participant[];
  rounds: Round[];
  payments: Payment[];
  monthlyAmount: number;
};

const MONTHS = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];

export function History({ participants, rounds, payments, monthlyAmount }: Props) {
  const totalCycle = participants.length * monthlyAmount * participants.length;
  const totalCollected = rounds.filter(r => r.completedAt).reduce((acc, r) => acc + r.totalCollected, 0);
  const completedRounds = rounds.filter(r => r.completedAt !== null).length;

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-foreground" style={{ fontFamily: "'Lora', serif" }}>Histórico do Ciclo</h2>
        <p className="text-sm mt-0.5" style={{ color: "#6b6455" }}>
          Registro completo de todas as rodadas e pagamentos
        </p>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-white rounded-2xl p-4 border text-center" style={{ borderColor: "rgba(28,26,23,0.1)" }}>
          <p className="text-xs mb-1" style={{ color: "#6b6455" }}>Rodadas concluídas</p>
          <p className="text-foreground" style={{ fontSize: "1.5rem", fontFamily: "'Lora', serif", fontWeight: 600 }}>{completedRounds}</p>
          <p className="text-xs" style={{ color: "#6b6455" }}>de {rounds.length}</p>
        </div>
        <div className="bg-white rounded-2xl p-4 border text-center" style={{ borderColor: "rgba(28,26,23,0.1)" }}>
          <p className="text-xs mb-1" style={{ color: "#6b6455" }}>Total distribuído</p>
          <p style={{ fontSize: "1.1rem", fontFamily: "'Lora', serif", fontWeight: 600, color: "#1a6b4a" }}>
            R$ {totalCollected.toLocaleString("pt-BR")}
          </p>
          <p className="text-xs" style={{ color: "#6b6455" }}>de R$ {totalCycle.toLocaleString("pt-BR")}</p>
        </div>
        <div className="bg-white rounded-2xl p-4 border text-center" style={{ borderColor: "rgba(28,26,23,0.1)" }}>
          <p className="text-xs mb-1" style={{ color: "#6b6455" }}>Progresso</p>
          <p className="text-foreground" style={{ fontSize: "1.5rem", fontFamily: "'Lora', serif", fontWeight: 600 }}>
            {Math.round((completedRounds / rounds.length) * 100)}%
          </p>
          <p className="text-xs" style={{ color: "#6b6455" }}>do ciclo</p>
        </div>
      </div>

      {/* Rounds timeline */}
      <div className="space-y-3">
        {rounds.map(r => {
          const winner = r.winnerId ? participants.find(p => p.id === r.winnerId) : null;
          const roundPayments = payments.filter(p => p.month === r.month && p.year === r.year);
          const paidCount = roundPayments.filter(p => p.paidAt !== null).length;
          const completed = r.completedAt !== null;

          return (
            <div
              key={r.id}
              className="bg-white rounded-2xl border overflow-hidden"
              style={{ borderColor: completed ? "rgba(26,107,74,0.2)" : "rgba(28,26,23,0.1)" }}
            >
              <div
                className="flex items-center gap-4 px-5 py-4"
                style={{ borderLeft: `3px solid ${completed ? "#1a6b4a" : "#ede9e2"}` }}
              >
                {/* Round number */}
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center text-white flex-shrink-0"
                  style={{ background: completed ? "#1a6b4a" : "#ede9e2", color: completed ? "white" : "#999" }}
                >
                  {completed ? <Trophy size={16} /> : <span style={{ fontSize: "13px", fontWeight: 600 }}>{r.number}</span>}
                </div>

                {/* Info */}
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="text-sm font-medium text-foreground">Rodada {r.number}</span>
                    <span
                      className="text-xs px-2 py-0.5 rounded-full"
                      style={{
                        background: completed ? "#e8f4ee" : "#fdf6e3",
                        color: completed ? "#1a6b4a" : "#8a6d00",
                      }}
                    >
                      {completed ? "Concluída" : "Em aberto"}
                    </span>
                    <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: "#f7f4ef", color: "#6b6455" }}>
                      {r.drawType === "sorteo" ? "🎲 Sorteio" : "📋 Ordem"}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-xs" style={{ color: "#6b6455" }}>
                    <span className="flex items-center gap-1">
                      <Calendar size={10} /> {MONTHS[r.month - 1]}/{r.year}
                    </span>
                    <span className="flex items-center gap-1">
                      <DollarSign size={10} /> R$ {(completed ? r.totalCollected : participants.length * monthlyAmount).toLocaleString("pt-BR")}
                    </span>
                    <span className="flex items-center gap-1">
                      {paidCount >= participants.length ? <CheckCircle2 size={10} style={{ color: "#1a6b4a" }} /> : <Clock size={10} />}
                      {paidCount}/{participants.length} pagamentos
                    </span>
                  </div>
                </div>

                {/* Winner */}
                {winner ? (
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <div
                      className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm"
                      style={{ background: winner.avatarColor }}
                    >
                      {winner.name.charAt(0)}
                    </div>
                    <div className="text-right">
                      <p className="text-xs font-medium text-foreground">{winner.name.split(" ")[0]}</p>
                      <p className="text-xs" style={{ color: "#6b6455" }}>Contemplada</p>
                    </div>
                  </div>
                ) : (
                  <div className="flex-shrink-0 text-right">
                    <p className="text-xs" style={{ color: "#6b6455" }}>Aguardando</p>
                    <p className="text-xs" style={{ color: "#c0392b" }}>sorteio</p>
                  </div>
                )}
              </div>

              {/* Payment detail */}
              {completed && (
                <div className="px-5 pb-4 pt-0">
                  <div className="flex gap-1.5 flex-wrap">
                    {participants.map(p => {
                      const pay = roundPayments.find(pay => pay.participantId === p.id);
                      const paid = pay?.paidAt != null;
                      return (
                        <div
                          key={p.id}
                          className="w-6 h-6 rounded-full flex items-center justify-center text-white"
                          style={{ background: paid ? p.avatarColor : "#ede9e2", color: paid ? "white" : "#bbb", fontSize: "10px" }}
                          title={`${p.name} — ${paid ? "Pago" : "Não pago"}`}
                        >
                          {p.name.charAt(0)}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
