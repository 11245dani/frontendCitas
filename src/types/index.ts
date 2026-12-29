export type UserRole = 'admin' | 'cliente';

export interface User {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  phone: string | null;
  photo: string | null;
  business?: Business;
}

export interface Business {
  id: number;
  name: string;
  description: string | null;
  logo: string | null;
  portada: string | null;
  address: string | null;
  phone: string | null;
  email: string | null;
  primary_color: string;
  secondary_color: string;
  facebook_url: string | null;
  instagram_url: string | null;
  cancellation_policy: string | null;
  payment_methods: string[] | null;
}

export interface AuthResponse {
  user: User;
  business?: Business;
  token: string;
}

export interface BusinessHour {
  id: number;
  day_of_week: number;
  opens_at: string | null;
  closes_at: string | null;
  is_closed: boolean;
}

export interface BusinessBreak {
  id: number;
  day_of_week: number;
  starts_at: string;
  ends_at: string;
  label: string | null;
}

export interface BlockedDate {
  id: number;
  date: string;
  all_day: boolean;
  starts_at: string | null;
  ends_at: string | null;
  reason: string | null;
}

export interface AvailabilitySlot {
  start_time: string;
  end_time: string;
}

export type AvailabilityReason = 'closed_day' | 'closed_date' | 'past_hours' | 'fully_booked' | null;

export interface AvailabilityResponse {
  date: string;
  slots: AvailabilitySlot[];
  reason: AvailabilityReason;
  reason_detail: string | null;
}

export interface ServiceCategory {
  id: number;
  name: string;
}

export interface ServiceImage {
  id: number;
  path: string;
}

export interface Service {
  id: number;
  service_category_id: number | null;
  name: string;
  description: string | null;
  price: string;
  duration_minutes: number;
  status: 'activo' | 'inactivo';
  category?: ServiceCategory | null;
  images?: ServiceImage[];
}

export interface Worker {
  id: number;
  business_id?: number;
  user_id?: number | null;
  name: string;
  phone: string | null;
  photo: string | null;
  is_visible: boolean;
  reviews_count?: number;
  reviews_avg_rating?: number | string | null;
}

export interface PublicWorker {
  id: number;
  name: string;
  photo: string | null;
  reviews_count: number;
  reviews_avg_rating: number | string | null;
}

export type AppointmentStatus = 'pendiente' | 'confirmada' | 'completada' | 'cancelada' | 'no_asistio' | 'expirada';

export interface Review {
  id: number;
  business_id: number;
  client_id: number;
  appointment_id: number;
  service_id: number | null;
  worker_id: number | null;
  rating: number;
  comment: string | null;
  created_at: string;
  updated_at: string;
  deleted_at?: string | null;
  client?: { id: number; name: string; photo: string | null };
  service?: { id: number; name: string } | null;
  worker?: { id: number; name: string; photo?: string | null } | null;
  business?: { id: number; name: string; logo?: string | null } | null;
}

export interface PendingReviewAppointment {
  id: number;
  date: string;
  service: { id: number; name: string } | null;
  business: { id: number; name: string; logo: string | null } | null;
  worker: { id: number; name: string; photo: string | null } | null;
  needs_business_review: boolean;
  needs_worker_review: boolean;
}

export interface Appointment {
  id: number;
  business_id?: number;
  client_id?: number;
  service_id?: number;
  worker_id?: number | null;
  date: string;
  start_time: string;
  end_time: string;
  status: AppointmentStatus;
  notes: string | null;
  client?: { id: number; name: string; email?: string; phone?: string | null; photo?: string | null };
  service?: Service;
  business?: { id: number; name: string; phone: string | null; address: string | null };
  worker?: Worker | null;
  review?: { id: number; rating: number; comment: string | null } | null;
  reviews?: Review[];
  actual_end_time?: string | null;
  checked_in_at?: string | null;
  service_price?: string | null;
  discount_percentage?: string | null;
  final_price?: string | null;
  deleted_at?: string | null;
}

export interface BusinessSummary {
  id: number;
  name: string;
  description: string | null;
  logo: string | null;
  address: string | null;
  primary_color: string;
}

export interface Waitlist {
  id: number;
  preferred_date: string;
  status: 'esperando' | 'notificado' | 'aceptado' | 'expirado';
  appointment_id?: number | null;
  worker_id?: number | null;
  created_at?: string;
  business?: { id: number; name: string; phone?: string | null };
  client?: { id: number; name: string; phone: string | null };
  service?: { id: number; name: string };
  worker?: { id: number; name: string } | null;
}

export interface ClientSummary {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  photo: string | null;
  visits_count: number;
  total_spent: number;
  last_visit: string | null;
  no_show_count: number;
  cancellations_count: number;
}

export interface ClientFavoriteService {
  service_id: number;
  service_name: string;
  times_booked: number;
}

export interface ClientAppointmentHistoryItem {
  id: number;
  date: string;
  start_time: string;
  service: string;
  status: AppointmentStatus;
  price: string | null;
}

export interface ClientReviewItem {
  id: number;
  rating: number;
  comment: string | null;
  service: string | null;
  date: string;
}

export interface ClientDetail {
  client: { id: number; name: string; email: string; phone: string | null; photo: string | null };
  stats: {
    visits_count: number;
    total_spent: number;
    no_show_count: number;
    cancellations_count: number;
    last_visit: string | null;
    client_since: string | null;
  };
  favorite_services: ClientFavoriteService[];
  appointments_history: ClientAppointmentHistoryItem[];
  reviews: ClientReviewItem[];
}

export interface DashboardSummary {
  citas_hoy: Appointment[];
  clientes_nuevos_mes: number;
  ingresos_mes: string;
  ingresos_mes_anterior: string;
  ingresos_variacion: number | null;
  trabajador_top_mes: { worker_id: number; name: string; photo: string | null; total_citas: number } | null;
  trabajador_mejor_valorado: { worker_id: number; name: string; photo: string | null; rating: number } | null;
  valoraciones_recientes: {
    id: number;
    rating: number;
    comment: string | null;
    client: { id: number; name: string; photo: string | null };
  }[];
}

export interface DashboardStats {
  reservas_por_trabajador: { worker_id: number; name: string; photo: string | null; total_citas: number; completadas: number }[];
  ingresos_por_trabajador: { worker_id: number; name: string; total_ingresos: number }[];
  ingresos_por_mes: { mes: number; total: string }[];
  servicios_mas_vendidos: { name: string; total: number }[];
  horas_mas_solicitadas: { start_time: string; total: number }[];
  cancelaciones: number;
  clientes_frecuentes: { client_id: number; visitas: number; client: { id: number; name: string; photo: string | null } }[];
  ticket_promedio: number;
  total_completadas: number;
}

export interface AdminReview {
  id: number;
  rating: number;
  comment: string | null;
  created_at: string;
  client: { id: number; name: string; photo: string | null };
  service: { id: number; name: string } | null;
  deleted_at?: string | null;
}

export interface AppNotification {
  id: string;
  data: {
    type: string;
    title: string;
    message: string;
    appointment_id?: number;
    promotion_id?: number;
    waitlist_id?: number;
  };
  read_at: string | null;
  created_at: string;
}

export interface PaginatedNotifications {
  data: AppNotification[];
  current_page: number;
  last_page: number;
  total: number;
}

export interface ClientDashboardStats {
  total_citas: number;
  negocios_visitados: number;
  trabajador_favorito: { worker_id: number; name: string; photo: string | null; veces: number } | null;
  servicio_favorito: { service_id: number; name: string; veces: number } | null;
  gasto_acumulado: number;
  cliente_desde: string | null;
}

export interface SameDayAppointmentSummary {
  id: number;
  service: string | null;
  worker: string | null;
  start_time: string;
  end_time: string;
  ongoing: boolean;
}

export interface ClientDashboardData {
  next_appointment: Appointment | null;
  last_completed_today: Appointment | null;
  citas_mismo_dia: number;
  same_day_appointments: SameDayAppointmentSummary[];
  stats: ClientDashboardStats;
  actividad_reciente: Appointment[];
}

export interface FrequentService {
  service_id: number;
  name: string;
  veces: number;
  ultima_fecha: string;
  ultimo_negocio_id: number;
  ultimo_negocio: string | null;
  ultimo_worker_id: number | null;
  precio_promedio: number;
}

export interface FrequentBusiness {
  business_id: number;
  name: string;
  logo: string | null;
  visitas: number;
  ultima_visita: string;
  trabajador_favorito: string | null;
  servicio_mas_pedido_id: number | null;
  servicio_mas_pedido: string | null;
}

export interface FrequentWorker {
  worker_id: number;
  name: string;
  photo: string | null;
  business_id: number;
  negocio: string | null;
  veces: number;
  ultima_visita: string;
}

export interface ClientFrequentData {
  servicios_frecuentes: FrequentService[];
  negocios_frecuentes: FrequentBusiness[];
  trabajadores_favoritos: FrequentWorker[];
}

export interface ApiError {
  message: string;
  errors?: Record<string, string[]>;
}

export type FavoriteType = 'business' | 'worker' | 'service';

export interface FavoriteBusiness {
  favorite_id: number;
  business_id: number;
  name: string;
  logo: string | null;
  address: string | null;
}

export interface FavoriteWorker {
  favorite_id: number;
  worker_id: number;
  business_id: number;
  name: string;
  photo: string | null;
}

export interface FavoriteService {
  favorite_id: number;
  service_id: number;
  business_id: number;
  name: string;
  price: string;
  duration_minutes: number;
}

export interface FavoritesData {
  businesses: FavoriteBusiness[];
  workers: FavoriteWorker[];
  services: FavoriteService[];
}

export type GalleryImageType = 'antes' | 'despues' | 'general';

export interface GalleryImageItem {
  id: number;
  gallery_id?: number;
  service_id: number | null;
  path: string;
  type: GalleryImageType;
}

export interface Gallery {
  id: number;
  business_id?: number;
  name: string;
  accent_color?: string | null;
  images?: GalleryImageItem[];
}

export interface Promotion {
  id: number;
  business_id?: number;
  service_id: number | null;
  title: string;
  description: string | null;
  discount_percentage: string;
  starts_at: string;
  ends_at: string;
  active: boolean;
  service?: { id: number; name: string; price?: string } | null;
}

export interface PublicBusinessHour {
  day_of_week: number;
  opens_at: string | null;
  closes_at: string | null;
  is_closed: boolean;
}

export interface PublicBusinessProfile {
  id: number;
  name: string;
  description: string | null;
  logo: string | null;
  portada: string | null;
  address: string | null;
  phone: string | null;
  email: string | null;
  primary_color: string;
  secondary_color: string;
  facebook_url: string | null;
  instagram_url: string | null;
  cancellation_policy: string | null;
  payment_methods: string[] | null;
  business_hours?: PublicBusinessHour[];
}

export interface PublicReview {
  id: number;
  rating: number;
  comment: string | null;
  client: { id: number; name: string; photo: string | null };
  service: { id: number; name: string } | null;
}

export interface PublicGalleryAlbum {
  id: number;
  name: string;
  accent_color?: string | null;
  images: { id: number; path: string; type: string }[];
}