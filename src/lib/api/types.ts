/** Mirrors docs/API.md in the backend repository. Weekdays are ISO: 1 = Monday … 7 = Sunday. */
export type Weekday = 1 | 2 | 3 | 4 | 5 | 6 | 7
export type Session = { weekday: Weekday; start: string; end: string }

export type Doctor = {
  slug: string
  name: string
  qualifications: string[]
  title: string
  role: string | null
  specialities: string[]
  focus: string[]
  background: string[]
  photo: string | null
  bookingMode: 'online' | 'call'
  sessions: Session[]
}
export type Speciality = { slug: string; name: string }
export type Directory = { specialities: Speciality[]; doctors: Doctor[] }

export type Slot = { time: string; available: boolean }
export type DayAvailability = {
  date: string
  weekday: number
  status: 'open' | 'full' | 'closed' | 'leave'
  slots: Slot[]
}
export type NextSlot = { doctorSlug: string; date: string; time: string }

export type AppointmentStatus = 'booked' | 'confirmed' | 'completed' | 'cancelled' | 'no_show'
export type Appointment = {
  reference: string
  status: AppointmentStatus
  date: string
  time: string
  patientName: string
  visitType: 'new' | 'follow_up'
  doctor: { slug: string; name: string; title: string }
  canChange: boolean
  needsCall: boolean
}
export type StaffAppointment = Appointment & {
  id: string
  phone: string
  email: string | null
  age: number | null
  gender: string | null
  reason: string | null
  language: string
  createdAt: string
  source: 'web' | 'qr' | 'phone' | 'walk_in'
  /** Which poster was scanned. */
  place: string | null
  /** For staff only. */
  note: string | null
  /** Staff chose a time outside the published hours. */
  arranged: boolean
}
export type PublicFeedback = {
  name: string
  rating: number
  message: string
  department: string | null
  date: string
}

export type StaffRole = 'admin' | 'desk' | 'doctor'
export type StaffUser = { id: string; name: string; email: string; role: StaffRole; doctor: { slug: string; name: string } | null }
export type Account = StaffUser & { active: boolean; createdAt: string }
export type PosterCount = { place: string | null; bookings: number; lastBookedAt: string }
export type StaffDoctor = Doctor & { id: string; active: boolean }
export type Leave = {
  id: string
  from: string
  to: string
  start: string | null
  end: string | null
  note: string | null
}
export type StaffSummary = {
  today: { total: number } & Record<AppointmentStatus, number>
  next7Days: { date: string; count: number }[]
  byDoctorToday: { slug: string; name: string; count: number }[]
  newMessages: { enquiries: number; applications: number; feedback: number }
  needsCall: number
}
export type InboxType = 'enquiry' | 'application' | 'feedback'
export type InboxRow = {
  id: string
  status: string
  createdAt: string
  name: string
  message?: string | null
  phone?: string
  email?: string | null
  topic?: string
  department?: string | null
  qualification?: string
  experienceYears?: number
  rating?: number
  mayPublish?: boolean
}

export type FieldCode = 'required' | 'invalid' | 'too_long' | 'out_of_range'
export type Meta = { total: number; page: number; limit: number }
export type Envelope<T> =
  | { success: true; data: T; error: null; meta?: Meta }
  | {
      success: false
      data: null
      error: { code: string; message: string; fields?: Record<string, FieldCode> }
    }
