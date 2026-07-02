export type Role = "admin" | "member";

export type VoicePart =
  | "soprano"
  | "alto"
  | "tenor"
  | "basse"
  | "autre";

export interface Profile {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  voice_part: VoicePart;
  role: Role;
  created_at: string;
}

export interface Song {
  id: string;
  title: string;
  composer: string | null;
  audio_url: string | null;
  video_url: string | null;
  lyrics: string | null;
  exercise_url: string | null;
  notes: string | null;
  created_by: string | null;
  created_at: string;
}

export type EventType = "repetition" | "culte" | "concert" | "autre";

export interface ChoirEvent {
  id: string;
  title: string;
  event_date: string;
  event_time: string | null;
  location: string | null;
  type: EventType;
  notes: string | null;
  created_by: string | null;
  created_at: string;
}

export type AvailabilityStatus = "disponible" | "indisponible" | "incertain";

export interface Availability {
  id: string;
  event_id: string;
  user_id: string;
  status: AvailabilityStatus;
  reason: string | null;
  updated_at: string;
}
