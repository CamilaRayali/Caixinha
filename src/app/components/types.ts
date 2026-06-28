export type Participant = {
  id: string;
  name: string;
  phone: string;
  email: string;
  position: number; // position in the draw order
  joinedAt: string;
  avatarColor: string;
};

export type Payment = {
  id: string;
  participantId: string;
  month: number; // 1-based
  year: number;
  paidAt: string | null;
  amount: number;
};

export type Round = {
  id: string;
  number: number;
  month: number;
  year: number;
  winnerId: string | null;
  drawType: "sorteo" | "order";
  totalCollected: number;
  completedAt: string | null;
};

export type Caixinha = {
  id: string;
  name: string;
  monthlyAmount: number;
  totalParticipants: number;
  startDate: string;
  drawType: "sorteo" | "order";
  status: "active" | "completed" | "paused";
};
