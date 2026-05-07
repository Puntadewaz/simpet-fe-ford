// ─── Common ──────────────────────────────────────────────────────────────────

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  per_page: number;
  last_page: number;
}

export interface ApiResponse<T> {
  data: T;
  message?: string;
}

export type SortOrder = "asc" | "desc";

export interface TableParams {
  page?: number;
  per_page?: number;
  search?: string;
  sort_by?: string;
  sort_order?: SortOrder;
}

// ─── Auth ─────────────────────────────────────────────────────────────────────

export type UserRole =
  | "receptionist"
  | "veterinarian"
  | "assistant"
  | "groomer"
  | "boarding_staff"
  | "cashier"
  | "admin"
  | "management";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
  branch_id?: string;
}

// ─── Owner ────────────────────────────────────────────────────────────────────

export interface Owner {
  id: string;
  name: string;
  phone: string;
  email?: string;
  address?: string;
  emergency_contact?: string;
  emergency_phone?: string;
  notes?: string;
  is_blacklisted: boolean;
  loyalty_points: number;
  membership_id?: string;
  membership?: Membership;
  pets?: Pet[];
  created_at: string;
  updated_at: string;
}

// ─── Pet ──────────────────────────────────────────────────────────────────────

export type Gender = "male" | "female";
export type SterilizationStatus = "intact" | "neutered" | "spayed";

export interface Pet {
  id: string;
  owner_id: string;
  owner?: Owner;
  name: string;
  species: string;
  breed: string;
  gender: Gender;
  date_of_birth?: string;
  color?: string;
  weight_kg?: number;
  microchip_id?: string;
  sterilization_status: SterilizationStatus;
  allergies?: string;
  chronic_diseases?: string;
  food_preference?: string;
  avatar?: string;
  media?: PetMedia[];
  weight_history?: WeightRecord[];
  vaccinations?: Vaccination[];
  created_at: string;
  updated_at: string;
}

export interface WeightRecord {
  id: string;
  pet_id: string;
  weight_kg: number;
  recorded_at: string;
  notes?: string;
}

export interface PetMedia {
  id: string;
  pet_id: string;
  url: string;
  type: "image" | "video";
  caption?: string;
  created_at: string;
}

// ─── Appointment ──────────────────────────────────────────────────────────────

export type AppointmentStatus =
  | "pending"
  | "confirmed"
  | "checked_in"
  | "ongoing"
  | "completed"
  | "cancelled"
  | "no_show";

export type AppointmentType = "veterinary" | "grooming" | "boarding";

export interface Appointment {
  id: string;
  pet_id: string;
  pet?: Pet;
  owner_id: string;
  owner?: Owner;
  doctor_id?: string;
  doctor?: User;
  type: AppointmentType;
  status: AppointmentStatus;
  scheduled_at: string;
  duration_min?: number;
  notes?: string;
  chief_complaint?: string;
  created_at: string;
  updated_at: string;
}

// ─── EMR ──────────────────────────────────────────────────────────────────────

export interface EMR {
  id: string;
  pet_id: string;
  pet?: Pet;
  appointment_id?: string;
  doctor_id: string;
  doctor?: User;
  visit_date: string;
  chief_complaint: string;
  subjective?: string;
  objective?: string;
  vital_signs?: VitalSigns;
  assessment?: string;
  diagnoses?: Diagnosis[];
  procedures?: Procedure[];
  prescriptions?: Prescription[];
  attachments?: EMRAttachment[];
  follow_up?: string;
  surgery_notes?: string;
  inpatient_notes?: string;
  status: "draft" | "finalized";
  created_at: string;
  updated_at: string;
}

export interface VitalSigns {
  temperature?: number;
  heart_rate?: number;
  respiratory_rate?: number;
  weight_kg?: number;
  blood_pressure?: string;
  spo2?: number;
}

export interface Diagnosis {
  id: string;
  code?: string;
  name: string;
  type: "primary" | "secondary";
  notes?: string;
}

export interface Procedure {
  id: string;
  name: string;
  notes?: string;
  performed_by?: string;
}

export interface EMRAttachment {
  id: string;
  url: string;
  name: string;
  type: string;
}

// ─── Vaccination ──────────────────────────────────────────────────────────────

export type VaccineStatus = "upcoming" | "due" | "overdue" | "completed";

export interface Vaccination {
  id: string;
  pet_id: string;
  pet?: Pet;
  vaccine_name: string;
  vaccine_type: "vaccine" | "deworming" | "flea_tick";
  dose?: string;
  administered_by?: string;
  administered_at?: string;
  next_due_at?: string;
  status: VaccineStatus;
  batch_number?: string;
  notes?: string;
  certificate_url?: string;
}

// ─── Pharmacy ─────────────────────────────────────────────────────────────────

export type DrugStatus = "prescribed" | "verified" | "dispensed";

export interface Drug {
  id: string;
  name: string;
  generic_name?: string;
  category?: string;
  unit: string;
  stock: number;
  min_stock: number;
  price: number;
  expiry_date?: string;
  batch_number?: string;
  supplier_id?: string;
  is_active: boolean;
}

export interface Prescription {
  id: string;
  emr_id: string;
  drug_id: string;
  drug?: Drug;
  drug_name: string;
  dosage: string;
  frequency: string;
  duration: string;
  quantity: number;
  notes?: string;
  status: DrugStatus;
}

// ─── Inventory ────────────────────────────────────────────────────────────────

export type InventoryCategory = "food" | "accessories" | "medical_supplies" | "grooming_supplies";

export interface InventoryItem {
  id: string;
  name: string;
  category: InventoryCategory;
  sku?: string;
  unit: string;
  stock: number;
  min_stock: number;
  price: number;
  supplier_id?: string;
  warehouse?: string;
  notes?: string;
}

export interface StockMovement {
  id: string;
  item_id: string;
  item?: InventoryItem;
  type: "in" | "out" | "adjustment" | "transfer";
  quantity: number;
  notes?: string;
  created_by: string;
  created_at: string;
}

// ─── Grooming ─────────────────────────────────────────────────────────────────

export type GroomingStatus = "waiting" | "grooming" | "bathing" | "drying" | "styling" | "completed";

export interface GroomingSession {
  id: string;
  pet_id: string;
  pet?: Pet;
  groomer_id: string;
  groomer?: User;
  appointment_id?: string;
  package_id?: string;
  package?: GroomingPackage;
  status: GroomingStatus;
  started_at?: string;
  completed_at?: string;
  notes?: string;
  before_photos?: string[];
  after_photos?: string[];
  add_ons?: GroomingAddOn[];
  price: number;
}

export interface GroomingPackage {
  id: string;
  name: string;
  description?: string;
  price: number;
  duration_min: number;
  species: string[];
  inclusions: string[];
}

export interface GroomingAddOn {
  id: string;
  name: string;
  price: number;
}

// ─── Boarding ─────────────────────────────────────────────────────────────────

export type RoomStatus = "available" | "occupied" | "cleaning" | "reserved";

export interface BoardingRoom {
  id: string;
  name: string;
  type: string;
  capacity: number;
  status: RoomStatus;
  price_per_night: number;
  current_pet_id?: string;
  current_pet?: Pet;
  notes?: string;
}

export interface BoardingReservation {
  id: string;
  pet_id: string;
  pet?: Pet;
  room_id: string;
  room?: BoardingRoom;
  check_in: string;
  check_out: string;
  actual_check_in?: string;
  actual_check_out?: string;
  status: "confirmed" | "checked_in" | "checked_out" | "cancelled";
  feeding_schedule?: FeedingSchedule[];
  daily_notes?: BoardingDailyNote[];
  medications?: BoardingMedication[];
  price_per_night: number;
  total_price: number;
}

export interface FeedingSchedule {
  id: string;
  time: string;
  food: string;
  quantity: string;
  notes?: string;
}

export interface BoardingDailyNote {
  id: string;
  date: string;
  note: string;
  media?: string[];
  created_by: string;
}

export interface BoardingMedication {
  id: string;
  drug_name: string;
  dosage: string;
  schedule: string;
  notes?: string;
}

// ─── Billing ──────────────────────────────────────────────────────────────────

export type BillingStatus = "unpaid" | "partial" | "paid" | "refunded";
export type PaymentMethod = "cash" | "transfer" | "qris" | "card" | "wallet";

export interface Invoice {
  id: string;
  invoice_number: string;
  owner_id: string;
  owner?: Owner;
  pet_id?: string;
  pet?: Pet;
  items: InvoiceItem[];
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  paid: number;
  status: BillingStatus;
  payments?: Payment[];
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface InvoiceItem {
  id: string;
  name: string;
  type: "service" | "drug" | "grooming" | "boarding" | "package";
  quantity: number;
  unit_price: number;
  total: number;
  notes?: string;
}

export interface Payment {
  id: string;
  invoice_id: string;
  amount: number;
  method: PaymentMethod;
  reference?: string;
  paid_at: string;
  cashier_id: string;
}

// ─── Membership ───────────────────────────────────────────────────────────────

export type MembershipTier = "bronze" | "silver" | "gold" | "platinum";

export interface Membership {
  id: string;
  owner_id: string;
  tier: MembershipTier;
  points: number;
  start_date: string;
  end_date?: string;
  packages?: MembershipPackage[];
  is_active: boolean;
}

export interface MembershipPackage {
  id: string;
  name: string;
  type: "grooming" | "veterinary" | "vaccine";
  total_sessions: number;
  used_sessions: number;
  expiry_date?: string;
}

// ─── Dashboard ────────────────────────────────────────────────────────────────

export interface DashboardMetrics {
  revenue_today: number;
  revenue_month: number;
  appointments_today: number;
  appointments_pending: number;
  grooming_revenue_month: number;
  boarding_occupancy_pct: number;
  vaccine_due_count: number;
  active_patients: number;
  new_owners_month: number;
  top_services: { name: string; count: number; revenue: number }[];
  revenue_trend: { date: string; amount: number }[];
  appointment_trend: { date: string; count: number }[];
}

// ─── Notification ─────────────────────────────────────────────────────────────

export type NotificationType =
  | "appointment_reminder"
  | "vaccine_reminder"
  | "grooming_reminder"
  | "boarding_update"
  | "payment_due"
  | "system";

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  is_read: boolean;
  action_url?: string;
  created_at: string;
}
