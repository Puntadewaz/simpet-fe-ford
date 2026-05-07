import type {
  AppointmentStatus,
  VaccineStatus,
  BillingStatus,
  RoomStatus,
  GroomingStatus,
  DrugStatus,
  MembershipTier,
  UserRole,
} from "@/types";

export const APPOINTMENT_STATUS_CONFIG: Record<
  AppointmentStatus,
  { label: string; color: string; bg: string }
> = {
  pending: { label: "Pending", color: "text-amber-700", bg: "bg-amber-100" },
  confirmed: { label: "Confirmed", color: "text-blue-700", bg: "bg-blue-100" },
  checked_in: { label: "Checked In", color: "text-purple-700", bg: "bg-purple-100" },
  ongoing: { label: "Ongoing", color: "text-cyan-700", bg: "bg-cyan-100" },
  completed: { label: "Completed", color: "text-emerald-700", bg: "bg-emerald-100" },
  cancelled: { label: "Cancelled", color: "text-red-700", bg: "bg-red-100" },
  no_show: { label: "No Show", color: "text-gray-600", bg: "bg-gray-100" },
};

export const VACCINE_STATUS_CONFIG: Record<
  VaccineStatus,
  { label: string; color: string; bg: string }
> = {
  upcoming: { label: "Upcoming", color: "text-blue-700", bg: "bg-blue-100" },
  due: { label: "Due", color: "text-amber-700", bg: "bg-amber-100" },
  overdue: { label: "Overdue", color: "text-red-700", bg: "bg-red-100" },
  completed: { label: "Done", color: "text-emerald-700", bg: "bg-emerald-100" },
};

export const BILLING_STATUS_CONFIG: Record<
  BillingStatus,
  { label: string; color: string; bg: string }
> = {
  unpaid: { label: "Unpaid", color: "text-red-700", bg: "bg-red-100" },
  partial: { label: "Partial", color: "text-amber-700", bg: "bg-amber-100" },
  paid: { label: "Paid", color: "text-emerald-700", bg: "bg-emerald-100" },
  refunded: { label: "Refunded", color: "text-purple-700", bg: "bg-purple-100" },
};

export const ROOM_STATUS_CONFIG: Record<
  RoomStatus,
  { label: string; color: string; bg: string; dot: string }
> = {
  available: {
    label: "Available",
    color: "text-emerald-700",
    bg: "bg-emerald-100",
    dot: "bg-emerald-500",
  },
  occupied: { label: "Occupied", color: "text-red-700", bg: "bg-red-100", dot: "bg-red-500" },
  cleaning: {
    label: "Cleaning",
    color: "text-amber-700",
    bg: "bg-amber-100",
    dot: "bg-amber-500",
  },
  reserved: {
    label: "Reserved",
    color: "text-purple-700",
    bg: "bg-purple-100",
    dot: "bg-purple-500",
  },
};

export const GROOMING_STATUS_CONFIG: Record<
  GroomingStatus,
  { label: string; color: string; bg: string }
> = {
  waiting: { label: "Waiting", color: "text-gray-600", bg: "bg-gray-100" },
  grooming: { label: "Grooming", color: "text-blue-700", bg: "bg-blue-100" },
  bathing: { label: "Bathing", color: "text-cyan-700", bg: "bg-cyan-100" },
  drying: { label: "Drying", color: "text-amber-700", bg: "bg-amber-100" },
  styling: { label: "Styling", color: "text-purple-700", bg: "bg-purple-100" },
  completed: { label: "Completed", color: "text-emerald-700", bg: "bg-emerald-100" },
};

export const DRUG_STATUS_CONFIG: Record<
  DrugStatus,
  { label: string; color: string; bg: string }
> = {
  prescribed: { label: "Prescribed", color: "text-amber-700", bg: "bg-amber-100" },
  verified: { label: "Verified", color: "text-blue-700", bg: "bg-blue-100" },
  dispensed: { label: "Dispensed", color: "text-emerald-700", bg: "bg-emerald-100" },
};

export const MEMBERSHIP_TIER_CONFIG: Record<
  MembershipTier,
  { label: string; color: string; bg: string; border: string }
> = {
  bronze: {
    label: "Bronze",
    color: "text-orange-700",
    bg: "bg-orange-100",
    border: "border-orange-300",
  },
  silver: {
    label: "Silver",
    color: "text-slate-600",
    bg: "bg-slate-100",
    border: "border-slate-300",
  },
  gold: {
    label: "Gold",
    color: "text-yellow-700",
    bg: "bg-yellow-100",
    border: "border-yellow-300",
  },
  platinum: {
    label: "Platinum",
    color: "text-sky-700",
    bg: "bg-sky-100",
    border: "border-sky-300",
  },
};

export const ROLE_LABELS: Record<UserRole, string> = {
  receptionist: "Resepsionis",
  veterinarian: "Dokter Hewan",
  assistant: "Asisten",
  groomer: "Groomer",
  boarding_staff: "Staff Boarding",
  cashier: "Kasir",
  admin: "Administrator",
  management: "Manajemen",
};

export const SPECIES_LIST = [
  "Anjing",
  "Kucing",
  "Kelinci",
  "Hamster",
  "Burung",
  "Ikan",
  "Reptil",
  "Lainnya",
];

export const PAYMENT_METHODS = [
  { value: "cash", label: "Tunai" },
  { value: "transfer", label: "Transfer Bank" },
  { value: "qris", label: "QRIS" },
  { value: "card", label: "Kartu Debit/Kredit" },
  { value: "wallet", label: "Dompet Digital" },
];

export const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: "LayoutDashboard", roles: ["*"] },
  { href: "/owners", label: "Pemilik", icon: "Users", roles: ["receptionist", "admin", "management"] },
  { href: "/pets", label: "Hewan", icon: "PawPrint", roles: ["*"] },
  { href: "/appointments", label: "Appointment", icon: "CalendarDays", roles: ["*"] },
  { href: "/queue", label: "Antrian", icon: "ListOrdered", roles: ["receptionist", "veterinarian", "assistant"] },
  { href: "/emr", label: "EMR", icon: "FileText", roles: ["veterinarian", "assistant", "admin", "management"] },
  { href: "/vaccination", label: "Vaksinasi", icon: "Syringe", roles: ["veterinarian", "assistant", "receptionist"] },
  { href: "/pharmacy", label: "Farmasi", icon: "Pill", roles: ["veterinarian", "assistant", "cashier", "admin"] },
  { href: "/grooming", label: "Grooming", icon: "Scissors", roles: ["groomer", "receptionist", "admin", "management"] },
  { href: "/boarding", label: "Boarding", icon: "Hotel", roles: ["boarding_staff", "receptionist", "admin", "management"] },
  { href: "/inventory", label: "Inventori", icon: "Package", roles: ["admin", "management"] },
  { href: "/billing", label: "Billing", icon: "Receipt", roles: ["cashier", "admin", "management", "receptionist"] },
  { href: "/membership", label: "Membership", icon: "Star", roles: ["receptionist", "admin", "management"] },
  { href: "/reporting", label: "Laporan", icon: "BarChart3", roles: ["admin", "management"] },
  { href: "/settings", label: "Pengaturan", icon: "Settings", roles: ["admin", "management"] },
];
