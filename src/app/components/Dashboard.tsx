import { TrendingUp, Users, DollarSign, Trophy, Calendar, AlertCircle } from "lucide-react";
import type { Participant, Payment, Round, Caixinha } from "./types";

type Props = {
  caixinha: Caixinha;
  participants: Participant[];
  payments: Payment[];
  rounds: Round[];
  currentMonth: number;
  currentYear: number;
};

export function Dashboard({ caixinha, participants, payments, rounds, currentMonth, currentYear }: Props) {
  const currentPayments = payments.filter(p => p.month === currentMonth && p.year === currentYear);
  const paidCount = currentPayments.filter(p => p.paidAt !== null).length;
  const totalCollected = paidCount * caixinha.monthlyAmount;
  const completedRounds = rounds.filter(r => r.completedAt !== null);
  const lastRound = completedRounds[completedRounds.length - 1];
  const lastWinner = lastRound?.winnerId ? participants.find(p => p.id === lastRound.winnerId) : null;
  const pendingCount = participants.length - paidCount;

  const MONTHS = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];

  return (
    <div className="space-y-6">
      {/* Header card */}
      <div
        className="rounded-2xl p-6 text-white relative overflow-hidden"
        style={{ background: "linear-gradient(135deg, #1a6b4a 0%, #0f4a33 100%)" }}
      >
        <div className="absolute top-0 right-0 w-48 h-48 rounded-full opacity-10" style={{ background: "#d4a843", transform: "translate(30%, -30%)" }} />
        <div className="absolute bottom-0 left-1/2 w-32 h-32 rounded-full opacity-5" style={{ background: "#ffffff", transform: "translateY(50%)" }} />
        <div className="relative">
          <p className="text-green-200 text-sm mb-1">Caixinha ativa</p>
          <h1 className="text-white mb-1" style={{ fontFamily: "'Lora', serif", fontSize: "1.6rem", fontWeight: 600 }}>
            {caixinha.name}
          </h1>
          <p className="text-green-100 text-sm">
            Iniciada em {new Date(caixinha.startDate + "T12:00:00").toLocaleDateString("pt-BR", { month: "long", year: "numeric" })}
            {" · "}{participants.length} participantes
          </p>
          <div className="mt-4 flex items-end gap-6">
            <div>
              <p className="text-green-300 text-xs uppercase tracking-wider">Valor mensal</p>
              <p className="text-white text-2xl" style={{ fontFamily: "'Lora', serif", fontWeight: 600 }}>
                R$ {caixinha.monthlyAmount.toLocaleString("pt-BR")}
              </p>
            </div>
            <div>
              <p className="text-green-300 text-xs uppercase tracking-wider">Prêmio total</p>
              <p className="text-white text-2xl" style={{ fontFamily: "'Lora', serif", fontWeight: 600 }}>
                R$ {(caixinha.monthlyAmount * participants.length).toLocaleString("pt-BR")}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3">
        <StatCard
          icon={<Users size={18} />}
          label="Participantes"
          value={String(participants.length)}
          color="#1a6b4a"
          bg="#e8f4ee"
        />
        <StatCard
          icon={<DollarSign size={18} />}
          label="Arrecadado hoje"
          value={`R$ ${totalCollected.toLocaleString("pt-BR")}`}
          color="#d4a843"
          bg="#fdf6e3"
        />
        <StatCard
          icon={<Trophy size={18} />}
          label="Rodadas concluídas"
          value={`${completedRounds.length}/${participants.length}`}
          color="#2980b9"
          bg="#eaf4fb"
        />
        <StatCard
          icon={<AlertCircle size={18} />}
          label="Pagamentos pendentes"
          value={String(pendingCount)}
          color={pendingCount > 0 ? "#c0392b" : "#1a6b4a"}
          bg={pendingCount > 0 ? "#fdf0ee" : "#e8f4ee"}
        />
      </div>

      {/* Current month progress */}
      <div className="bg-white rounded-2xl p-5 border" style={{ borderColor: "rgba(28,26,23,0.1)" }}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-foreground flex items-center gap-2">
            <Calendar size={16} style={{ color: "#1a6b4a" }} />
            {MONTHS[currentMonth - 1]}/{currentYear} — Pagamentos
          </h3>
          <span className="text-sm" style={{ color: "#1a6b4a" }}>
            {paidCount}/{participants.length} pagos
          </span>
        </div>
        <div className="w-full rounded-full h-2.5 mb-4" style={{ background: "#ede9e2" }}>
          <div
            className="h-2.5 rounded-full transition-all"
            style={{ width: `${(paidCount / participants.length) * 100}%`, background: "linear-gradient(90deg, #1a6b4a, #27ae60)" }}
          />
        </div>
        <div className="grid gap-2" style={{ gridTemplateColumns: "repeat(5, 1fr)" }}>
          {participants.map(p => {
            const pay = currentPayments.find(pay => pay.participantId === p.id);
            const paid = pay?.paidAt != null;
            return (
              <div key={p.id} className="flex flex-col items-center gap-1">
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center text-xs text-white relative"
                  style={{ background: paid ? p.avatarColor : "#ede9e2", color: paid ? "white" : "#999" }}
                  title={p.name}
                >
                  {p.name.charAt(0)}
                  {paid && (
                    <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-green-500 border border-white flex items-center justify-center">
                      <span style={{ fontSize: "7px", color: "white" }}>✓</span>
                    </span>
                  )}
                </div>
                <span className="text-center leading-tight" style={{ fontSize: "9px", color: "#6b6455" }}>
                  {p.name.split(" ")[0]}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Last winner + progress */}
      <div className="grid grid-cols-1 gap-4">
        {lastWinner && lastRound && (
          <div className="bg-white rounded-2xl p-5 border flex items-center gap-4" style={{ borderColor: "rgba(28,26,23,0.1)" }}>
            <div
              className="w-14 h-14 rounded-full flex items-center justify-center text-white text-xl flex-shrink-0"
              style={{ background: lastWinner.avatarColor }}
            >
              {lastWinner.name.charAt(0)}
            </div>
            <div>
              <p className="text-sm" style={{ color: "#6b6455" }}>Última contemplada · Rodada {lastRound.number}</p>
              <p className="text-foreground">{lastWinner.name}</p>
              <p className="text-sm" style={{ color: "#1a6b4a" }}>
                R$ {lastRound.totalCollected.toLocaleString("pt-BR")} em {MONTHS[lastRound.month - 1]}/{lastRound.year}
              </p>
            </div>
            <Trophy size={24} className="ml-auto flex-shrink-0" style={{ color: "#d4a843" }} />
          </div>
        )}

        <div className="bg-white rounded-2xl p-5 border" style={{ borderColor: "rgba(28,26,23,0.1)" }}>
          <p className="text-sm mb-3 flex items-center gap-2" style={{ color: "#6b6455" }}>
            <TrendingUp size={14} style={{ color: "#1a6b4a" }} />
            Progresso do ciclo
          </p>
          <div className="space-y-1.5">
            {rounds.map(r => {
              const winner = r.winnerId ? participants.find(p => p.id === r.winnerId) : null;
              return (
                <div key={r.id} className="flex items-center gap-2">
                  <div
                    className="w-5 h-5 rounded-full flex items-center justify-center text-white flex-shrink-0"
                    style={{ fontSize: "9px", background: r.completedAt ? "#1a6b4a" : "#ede9e2", color: r.completedAt ? "white" : "#999" }}
                  >
                    {r.number}
                  </div>
                  <div className="flex-1 h-1.5 rounded-full" style={{ background: "#ede9e2" }}>
                    <div className="h-1.5 rounded-full" style={{ width: r.completedAt ? "100%" : "0%", background: "#1a6b4a" }} />
                  </div>
                  <span style={{ fontSize: "11px", color: "#6b6455", minWidth: "80px", textAlign: "right" }}>
                    {winner ? winner.name.split(" ")[0] : MONTHS[r.month - 1] + "/" + r.year}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, color, bg }: { icon: React.ReactNode; label: string; value: string; color: string; bg: string }) {
  return (
    <div className="bg-white rounded-2xl p-4 border" style={{ borderColor: "rgba(28,26,23,0.1)" }}>
      <div className="flex items-center gap-2 mb-2">
        <div className="w-7 h-7 rounded-full flex items-center justify-center" style={{ background: bg, color }}>
          {icon}
        </div>
        <span className="text-xs" style={{ color: "#6b6455" }}>{label}</span>
      </div>
      <p className="text-foreground" style={{ fontSize: "1.1rem", fontWeight: 600 }}>{value}</p>
    </div>
  );
}
