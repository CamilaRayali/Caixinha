import { useState } from "react";
import { LayoutDashboard, Users, Wallet, Shuffle, History } from "lucide-react";
import { Dashboard } from "./components/Dashboard";
import { Participants } from "./components/Participants";
import { Payments } from "./components/Payments";
import { Draw } from "./components/Draw";
import { History as HistoryView } from "./components/History";
import {
  caixinha as initialCaixinha,
  participants as initialParticipants,
  payments as initialPayments,
  rounds as initialRounds,
} from "./components/mockData";
import type { Participant, Payment, Round } from "./components/types";

type Tab = "dashboard" | "participants" | "payments" | "draw" | "history";

const TABS: { id: Tab; label: string; icon: React.ReactNode }[] = [
  { id: "dashboard",    label: "Início",        icon: <LayoutDashboard size={18} /> },
  { id: "participants", label: "Participantes",  icon: <Users size={18} /> },
  { id: "payments",     label: "Pagamentos",     icon: <Wallet size={18} /> },
  { id: "draw",         label: "Sorteio",        icon: <Shuffle size={18} /> },
  { id: "history",      label: "Histórico",      icon: <History size={18} /> },
];

export default function App() {
  const [tab, setTab] = useState<Tab>("dashboard");
  const [participants, setParticipants] = useState<Participant[]>(initialParticipants);
  const [payments, setPayments] = useState<Payment[]>(initialPayments);
  const [rounds, setRounds] = useState<Round[]>(initialRounds);
  const caixinha = initialCaixinha;

  const currentMonth = 4;
  const currentYear = 2025;

  function handleAddParticipant(p: Participant) {
    setParticipants(prev => [...prev, p]);
    // Add payment slots for all current months
    const newPayments: Payment[] = [];
    for (let m = 1; m <= currentMonth; m++) {
      newPayments.push({ id: `pay-${m}-${p.id}`, participantId: p.id, month: m, year: currentYear, paidAt: null, amount: caixinha.monthlyAmount });
    }
    setPayments(prev => [...prev, ...newPayments]);
  }

  function handleRemoveParticipant(id: string) {
    setParticipants(prev => prev.filter(p => p.id !== id));
    setPayments(prev => prev.filter(p => p.participantId !== id));
  }

  function handleEditParticipant(updated: import("./components/types").Participant) {
    setParticipants(prev => prev.map(p => p.id === updated.id ? updated : p));
  }

  function handleTogglePayment(participantId: string, month: number, year: number) {
    setPayments(prev => {
      const existing = prev.find(p => p.participantId === participantId && p.month === month && p.year === year);
      if (existing) {
        return prev.map(p =>
          p.participantId === participantId && p.month === month && p.year === year
            ? { ...p, paidAt: p.paidAt ? null : new Date().toISOString().split("T")[0] }
            : p
        );
      } else {
        return [
          ...prev,
          { id: `pay-${month}-${year}-${participantId}`, participantId, month, year, paidAt: new Date().toISOString().split("T")[0], amount: caixinha.monthlyAmount },
        ];
      }
    });
  }

  function handleDrawComplete(round: Round) {
    setRounds(prev => {
      const updated = prev.map(r => r.id === round.id ? round : r);
      // If all rounds are done, no next round needed; otherwise ensure next round exists
      const nextNumber = round.number + 1;
      const hasNext = prev.find(r => r.number === nextNumber);
      if (!hasNext && nextNumber <= participants.length) {
        const nextMonth = round.month === 12 ? 1 : round.month + 1;
        const nextYear = round.month === 12 ? round.year + 1 : round.year;
        return [
          ...updated,
          { id: `r${nextNumber}`, number: nextNumber, month: nextMonth, year: nextYear, winnerId: null, drawType: "sorteo", totalCollected: 0, completedAt: null },
        ];
      }
      return updated;
    });
  }

  return (
    <div className="min-h-screen" style={{ background: "#f7f4ef" }}>
      <div className="w-full px-4 pb-28 pt-5" style={{ maxWidth: "480px", margin: "0 auto" }}>
        {/* Top bar */}
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center text-white"
              style={{ background: "#1a6b4a" }}
            >
              <span style={{ fontSize: "18px" }}>💰</span>
            </div>
            <span className="font-semibold text-foreground" style={{ fontFamily: "'Lora', serif", fontSize: "1.1rem" }}>Caixinha</span>
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs" style={{ background: "#e8f4ee", color: "#1a6b4a" }}>
            <div className="w-1.5 h-1.5 rounded-full bg-green-500" />
            Ativa
          </div>
        </div>

        {/* Page content */}
        <div>
          {tab === "dashboard" && (
            <Dashboard
              caixinha={caixinha}
              participants={participants}
              payments={payments}
              rounds={rounds}
              currentMonth={currentMonth}
              currentYear={currentYear}
            />
          )}
          {tab === "participants" && (
            <Participants
              participants={participants}
              onAdd={handleAddParticipant}
              onRemove={handleRemoveParticipant}
              onEdit={handleEditParticipant}
              onImport={setParticipants}
            />
          )}
          {tab === "payments" && (
            <Payments
              participants={participants}
              payments={payments}
              monthlyAmount={caixinha.monthlyAmount}
              onTogglePayment={handleTogglePayment}
            />
          )}
          {tab === "draw" && (
            <Draw
              participants={participants}
              rounds={rounds}
              monthlyAmount={caixinha.monthlyAmount}
              onDrawComplete={handleDrawComplete}
            />
          )}
          {tab === "history" && (
            <HistoryView
              participants={participants}
              rounds={rounds}
              payments={payments}
              monthlyAmount={caixinha.monthlyAmount}
            />
          )}
        </div>
      </div>

      {/* Bottom navigation */}
      <nav
        className="fixed bottom-0 left-0 right-0 border-t"
        style={{ background: "white", borderColor: "rgba(28,26,23,0.1)", paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
      >
        <div className="flex" style={{ maxWidth: "480px", margin: "0 auto" }}>
          {TABS.map(t => {
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className="flex-1 flex flex-col items-center gap-1 py-3 transition-colors"
                style={{ color: active ? "#1a6b4a" : "#b5b0a4", minHeight: "60px", WebkitTapHighlightColor: "transparent" }}
              >
                <span style={{ opacity: active ? 1 : 0.55 }}>{t.icon}</span>
                <span style={{ fontSize: "10px", fontWeight: active ? 600 : 400, letterSpacing: "0.01em" }}>{t.label}</span>
                {active && (
                  <div className="w-4 h-0.5 rounded-full" style={{ background: "#1a6b4a" }} />
                )}
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
