export const categories = [
  "puncture",
  "starting",
  "battery",
  "fuel",
  "mechanical",
  "towing",
] as const;
export const areas = ["KGRCET", "Moinabad", "Aziz Nagar"] as const;
export type Category = (typeof categories)[number];
export type Area = (typeof areas)[number];
export const flow = [
  "REQUESTED",
  "QUOTED",
  "APPROVED",
  "EN_ROUTE",
  "ARRIVED",
  "COMPLETED",
] as const;
export type Status = (typeof flow)[number] | "DECLINED" | "CANCELLED";
export const transitions = {
  quote: { from: ["REQUESTED"], to: "QUOTED", role: "mechanic" },
  decline: { from: ["REQUESTED"], to: "DECLINED", role: "mechanic" },
  approve: { from: ["QUOTED"], to: "APPROVED", role: "rider" },
  reject: { from: ["QUOTED"], to: "DECLINED", role: "rider" },
  cancel: {
    from: ["REQUESTED", "QUOTED", "APPROVED"],
    to: "CANCELLED",
    role: "rider",
  },
  depart: { from: ["APPROVED"], to: "EN_ROUTE", role: "mechanic" },
  arrive: { from: ["EN_ROUTE"], to: "ARRIVED", role: "mechanic" },
  complete: { from: ["ARRIVED"], to: "COMPLETED", role: "mechanic" },
} as const;
export type Action = keyof typeof transitions;
export const terminal = (status: Status) =>
  ["COMPLETED", "DECLINED", "CANCELLED"].includes(status);
export type Mechanic = {
  id: number;
  name: string;
  area: Area;
  services: Category[];
  available: boolean;
  fee_paise: number;
  eta_minutes: number;
};
export type Assistance = {
  id: string;
  mechanic_id: number;
  name: string;
  area: Area;
  category: Category;
  status: Status;
  quote_paise: number | null;
  eta_minutes: number | null;
  created_at: string;
  updated_at: string;
  events: { status: Status; time: string }[];
};
