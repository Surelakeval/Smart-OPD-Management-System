export type Gender = 'MALE' | 'FEMALE' | 'OTHER';
export type AppointmentStatus = 'BOOKED' | 'CHECKED_IN' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';

export interface Page<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
  first: boolean;
  last: boolean;
}

export interface Patient {
  id: number;
  patientCode: string;
  name: string;
  gender: Gender;
  age: number;
  phone: string;
  createdAt: string;
  updatedAt: string;
}

export interface PatientRequest {
  name: string;
  gender: Gender;
  age: number;
  phone: string;
}

export interface Doctor {
  id: number;
  doctorCode: string;
  name: string;
  specialization: string;
  department: string;
  phone: string;
  available: boolean;
  createdAt: string;
}

export interface DoctorRequest {
  name: string;
  specialization: string;
  department: string;
  phone: string;
  available: boolean;
}

export interface Slot {
  time: string;
  available: boolean;
  appointmentId?: number;
}

export interface Appointment {
  id: number;
  appointmentCode: string;
  patient: Patient;
  doctor: Doctor;
  appointmentDate: string;
  appointmentTime: string;
  tokenNumber: number;
  reason?: string;
  status: AppointmentStatus;
  walkIn: boolean;
  createdAt: string;
}

export interface AppointmentRequest {
  patientId: number;
  doctorId: number;
  appointmentDate: string;
  appointmentTime?: string;
  reason?: string;
  walkIn: boolean;
}

export interface Consultation {
  id: number;
  consultationCode: string;
  appointment: Appointment;
  bloodPressure?: string;
  temperature?: number;
  pulseRate?: number;
  weight?: number;
  symptoms: string;
  examinationNotes?: string;
  diagnosis?: string;
  prescription?: string;
  doctorNotes?: string;
  followUpDate?: string;
  createdAt: string;
}

export interface ConsultationRequest {
  appointmentId: number;
  bloodPressure?: string;
  temperature?: number;
  pulseRate?: number;
  weight?: number;
  symptoms: string;
  examinationNotes?: string;
  diagnosis?: string;
  prescription?: string;
  doctorNotes?: string;
  followUpDate?: string;
}

export interface QueueItem {
  appointmentId: number;
  appointmentCode: string;
  tokenNumber: number;
  patientName: string;
  patientCode: string;
  patientAge: number;
  reason?: string;
  status: AppointmentStatus;
  appointmentDate: string;
  appointmentTime: string;
  doctorId: number;
  doctorName: string;
}

export interface NotificationItem {
  id: number;
  appointmentId: number;
  appointmentCode: string;
  patientName: string;
  message: string;
  channel: 'CONSOLE' | 'SMS' | 'WHATSAPP';
  sentAt: string;
}

export interface DoctorStats {
  doctorId: number;
  doctorName: string;
  appointmentCount: number;
}

export interface DashboardStats {
  totalPatients: number;
  todayAppointments: number;
  completedConsultationsToday: number;
  pendingAppointments: number;
  totalDoctors: number;
  appointmentStatusCounts: Record<string, number>;
  doctorWiseStats: DoctorStats[];
  recentAppointments: Appointment[];
  recentPatients: Patient[];
}
