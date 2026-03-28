export type TournamentStatus =
  | "draft"
  | "registration_open"
  | "active"
  | "completed";

export type JoinRequestStatus = "pending" | "approved" | "rejected";

export type FoodPreference = "veg" | "non_veg" | "vegan" | "other";

export interface UserProfile {
  uid: string;
  email: string;
  fullName: string;
  phone?: string;
  createdAt?: Date | null;
  updatedAt?: Date | null;
}

export interface Tournament {
  id: string;
  name: string;
  location: string;
  description?: string;
  createdByUid: string;
  startDate?: Date | null;
  status: TournamentStatus;
  createdAt?: Date | null;
  updatedAt?: Date | null;
}

export interface JoinRequest {
  id: string;
  tournamentId: string;
  tournamentName: string;
  userId: string;
  userName: string;
  userEmail: string;
  foodPreference: FoodPreference;
  foodPreferenceNotes?: string;
  status: JoinRequestStatus;
  requestedAt?: Date | null;
  reviewedAt?: Date | null;
  reviewedByUid?: string;
}

export interface Participant {
  id: string;
  tournamentId: string;
  userId: string;
  userName: string;
  userEmail: string;
  foodPreference: FoodPreference;
  approvedAt?: Date | null;
}

export interface HomeTournamentBuckets {
  currentTournament: Tournament | null;
  pastTournaments: Tournament[];
}
