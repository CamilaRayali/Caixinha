import { useState } from "react";
import { Check, Clock, ChevronLeft, ChevronRight } from "lucide-react";
import type { Participant, Payment } from "./types";

type Props = {
  participants: Participant[];
  payments: Payment[];
  monthlyAmount: number;
  onTogglePayment: (participantId: string, month: number, year: number) => void;
};

const MONTHS = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];

export function Payments({ participants, payments, monthlyAmount, onTogglePayment }: Props) {
  const today = new Date();
  const [viewMonth, setViewMonth] = useState(today.getMonth() + 1);
  const [viewYear, setViewYear] = useState(today.getFullYear());

  function prevMonth() {
    if (viewMonth === 1) { setViewMonth(12); setViewYear(y => y - 1); }
    else setViewMonth(m => m - 1);
  }
  function nextMonth() {
    if (viewMonth === 12) { setViewMonth(1); setViewYear(y => y + 1); }
    else setViewMonth(m => m + 1);
  }

  const monthPayments = payments.filter(p => p.month === viewMonth && p.year === viewYear);
  const paidCount = monthPayments.filter(p => p.paidAt !== null).length;
  const totalCollected = paidCount * monthlyAmount;

  function getPayment(participantId: string) {
    return monthPayments.find(p => p.participantId === participantId);
  }

  return (
    <div className="space-y-4">
      {/* Month navigation */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-foreground" style={{ fontFamily: "'Lora', serif" }}>Pagamentos</h2>
          <p className="text-sm mt-0.5" style={{ color: "#6b6455" }}>
            R$ {totalCollected.toLocaleString("pt-BR")} arrecadados · {paidCount}/{participants.length} pagos
          </p>
        </div>
        <div className="flex items-center gap-1 bg-white border rounded-xl px-2" style={{ borderColor: "rgba(28,26,23,0.1)", minHeight: "44px" }}>
          <button onClick={prevMonth} className="p-2 rounded-lg" style={{ WebkitTapHighlightColor: "transparent" }}>
            <ChevronLeft size={18} style={{ color: "#6b6455" }} />
          </button>
          <span className="text-sm font-medium w-28 text-center text-foreground">
            {MONTHS[viewMonth - 1]} {viewYear}
          </span>
          <button onClick={nextMonth} className="p-2 rounded-lg" style={{ WebkitTapHighlightColor: "transparent" }}>
            <ChevronRight size={18} style={{ color: "#6b6455" }} />
          </button>
        </div>
      </div>

      {/* Progress bar */}
      <div className="bg-white rounded-2xl p-4 border" style={{ borderColor: "rgba(28,26,23,0.1)" }}>
        <div className="flex justify-between text-sm mb-2">
          <span style={{ color: "#6b6455" }}>Progresso do mês</span>
          <span style={{ color: "#1a6b4a" }}>{Math.round((paidCount / participants.length) * 100)}%</span>
        </div>
        <div className="w-full h-2 rounded-full" style={{ background: "#ede9e2" }}>
          <div
            className="h-2 rounded-full transition-all"
            style={{ width: `${(paidCount / Math.max(participants.length, 1)) * 100}%`, background: "linear-gradient(90deg, #1a6b4a, #27ae60)" }}
          />
        </div>
        <div className="flex gap-4 mt-3">
          <div className="flex items-center gap-1.5 text-xs" style={{ color: "#1a6b4a" }}>
            <div className="w-2 h-2 rounded-full bg-green-600" />
            {paidCount} pagos
          </div>
          <div className="flex items-center gap-1.5 text-xs" style={{ color: "#c0392b" }}>
            <div className="w-2 h-2 rounded-full" style={{ background: "#c0392b" }} />
            {participants.length - paidCount} pendentes
          </div>
        </div>
      </div>

      {/* Participants list */}
      <div className="space-y-2">
        {participants.map(p => {
          const pay = getPayment(p.id);
          const paid = pay?.paidAt != null;
          return (
            <div
              key={p.id}
              className="bg-white rounded-2xl px-4 py-3 border flex items-center gap-3"
              style={{ borderColor: "rgba(28,26,23,0.1)" }}
            >
              <div
                className="w-9 h-9 rounded-full flex items-center justify-center text-white text-sm font-medium flex-shrink-0"
                style={{ background: p.avatarColor }}
              >
                {p.name.charAt(0)}
              </div>
              <div className="flex-1">
                <p className="text-sm text-foreground font-medium">{p.name}</p>
                <p className="text-xs mt-0.5" style={{ color: paid ? "#1a6b4a" : "#c0392b" }}>
                  {paid
                    ? `Pago em ${new Date(pay.paidAt! + "T12:00:00").toLocaleDateString("pt-BR")}`
                    : "Aguardando pagamento"
                  }
                </p>
              </div>
              <div className="flex items-center gap-3 flex-shrink-0">
                <span className="text-sm font-medium text-foreground">
                  R$ {monthlyAmount.toLocaleString("pt-BR")}
                </span>
                <button
                  onClick={() => onTogglePayment(p.id, viewMonth, viewYear)}
                  className="w-11 h-11 rounded-full flex items-center justify-center transition-all active:scale-95"
                  style={{
                    background: paid ? "#1a6b4a" : "#ede9e2",
                    color: paid ? "white" : "#999",
                    WebkitTapHighlightColor: "transparent",
                  }}
                  title={paid ? "Marcar como pendente" : "Confirmar pagamento"}
                >
                  {paid ? <Check size={14} /> : <Clock size={14} />}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
