import type { Participant, Payment, Round, Caixinha } from "./types";

export const AVATAR_COLORS = [
  "#1a6b4a", "#d4a843", "#c0392b", "#2980b9", "#8e44ad",
  "#16a085", "#e67e22", "#2c3e50", "#27ae60", "#e74c3c",
];

export const caixinha: Caixinha = {
  id: "cx-001",
  name: "Caixinha das Amigas 💚",
  monthlyAmount: 300,
  totalParticipants: 10,
  startDate: "2025-01-01",
  drawType: "sorteo",
  status: "active",
};

export const participants: Participant[] = [
  { id: "p1", name: "Ana Lima",       phone: "(11) 99100-2233", email: "ana@email.com",     position: 1,  joinedAt: "2025-01-01", avatarColor: AVATAR_COLORS[0] },
  { id: "p2", name: "Beatriz Souza",  phone: "(11) 98200-3344", email: "bea@email.com",     position: 2,  joinedAt: "2025-01-01", avatarColor: AVATAR_COLORS[1] },
  { id: "p3", name: "Camila Reis",    phone: "(21) 97300-4455", email: "cami@email.com",    position: 3,  joinedAt: "2025-01-01", avatarColor: AVATAR_COLORS[2] },
  { id: "p4", name: "Daniela Costa",  phone: "(31) 96400-5566", email: "dani@email.com",    position: 4,  joinedAt: "2025-01-01", avatarColor: AVATAR_COLORS[3] },
  { id: "p5", name: "Eliane Martins", phone: "(41) 95500-6677", email: "eli@email.com",     position: 5,  joinedAt: "2025-01-01", avatarColor: AVATAR_COLORS[4] },
  { id: "p6", name: "Fernanda Dias",  phone: "(51) 94600-7788", email: "fer@email.com",     position: 6,  joinedAt: "2025-01-01", avatarColor: AVATAR_COLORS[5] },
  { id: "p7", name: "Gabriela Nunes", phone: "(61) 93700-8899", email: "gabi@email.com",    position: 7,  joinedAt: "2025-01-01", avatarColor: AVATAR_COLORS[6] },
  { id: "p8", name: "Helena Rocha",   phone: "(71) 92800-9900", email: "hel@email.com",     position: 8,  joinedAt: "2025-01-01", avatarColor: AVATAR_COLORS[7] },
  { id: "p9", name: "Isabela Torres", phone: "(81) 91900-0011", email: "isa@email.com",     position: 9,  joinedAt: "2025-01-01", avatarColor: AVATAR_COLORS[8] },
  { id: "p10", name: "Juliana Alves", phone: "(91) 90000-1122", email: "ju@email.com",      position: 10, joinedAt: "2025-01-01", avatarColor: AVATAR_COLORS[9] },
];

export const payments: Payment[] = [
  // January - all paid
  ...participants.map((p, i) => ({ id: `pay-jan-${p.id}`, participantId: p.id, month: 1, year: 2025, paidAt: `2025-01-0${(i % 5) + 2}`, amount: 300 })),
  // February - all paid
  ...participants.map((p, i) => ({ id: `pay-feb-${p.id}`, participantId: p.id, month: 2, year: 2025, paidAt: `2025-02-0${(i % 5) + 2}`, amount: 300 })),
  // March - most paid
  ...participants.slice(0, 8).map((p, i) => ({ id: `pay-mar-${p.id}`, participantId: p.id, month: 3, year: 2025, paidAt: `2025-03-0${(i % 5) + 2}`, amount: 300 })),
  { id: "pay-mar-p9", participantId: "p9", month: 3, year: 2025, paidAt: null, amount: 300 },
  { id: "pay-mar-p10", participantId: "p10", month: 3, year: 2025, paidAt: null, amount: 300 },
  // April - current month, partial
  ...participants.slice(0, 5).map((p, i) => ({ id: `pay-apr-${p.id}`, participantId: p.id, month: 4, year: 2025, paidAt: `2025-04-0${(i % 3) + 2}`, amount: 300 })),
  ...participants.slice(5).map((p) => ({ id: `pay-apr-${p.id}`, participantId: p.id, month: 4, year: 2025, paidAt: null, amount: 300 })),
];

export const rounds: Round[] = [
  { id: "r1", number: 1, month: 1, year: 2025, winnerId: "p3", drawType: "sorteo", totalCollected: 3000, completedAt: "2025-01-31" },
  { id: "r2", number: 2, month: 2, year: 2025, winnerId: "p7", drawType: "sorteo", totalCollected: 3000, completedAt: "2025-02-28" },
  { id: "r3", number: 3, month: 3, year: 2025, winnerId: "p1", drawType: "sorteo", totalCollected: 2400, completedAt: "2025-03-31" },
  { id: "r4", number: 4, month: 4, year: 2025, winnerId: null, drawType: "sorteo", totalCollected: 0, completedAt: null },
];
