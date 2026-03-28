import { initializeApp } from "firebase/app";
import {
  createUserWithEmailAndPassword,
  getAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  type User,
} from "firebase/auth";
import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  getFirestore,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import type {
  FoodPreference,
  HomeTournamentBuckets,
  JoinRequest,
  JoinRequestStatus,
  Participant,
  Tournament,
  TournamentStatus,
  UserProfile,
} from "./domain";

const firebaseConfig = {
  apiKey: "AIzaSyCqFT43zEqJQ_uqat5MYkxOQNVT0LRdpG4",
  authDomain: "carrom-scoreboard.firebaseapp.com",
  projectId: "carrom-scoreboard",
  storageBucket: "carrom-scoreboard.firebasestorage.app",
  messagingSenderId: "862163575261",
  appId: "1:862163575261:web:e0ce2b920af7d48e661634"
};

const app = initializeApp(firebaseConfig);
const auth = typeof window !== "undefined" ? getAuth(app) : null;
const db = getFirestore(app);

const toDate = (value: unknown): Date | null => {
  if (!value) {
    return null;
  }

  if (value instanceof Date) {
    return value;
  }

  if (value instanceof Timestamp) {
    return value.toDate();
  }

  if (
    typeof value === "object" &&
    value !== null &&
    "toDate" in value &&
    typeof (value as { toDate: unknown }).toDate === "function"
  ) {
    return (value as { toDate: () => Date }).toDate();
  }

  return null;
};

const toTournament = (id: string, data: Record<string, unknown>): Tournament => {
  return {
    id,
    name: String(data.name ?? "Unnamed Tournament"),
    location: String(data.location ?? "TBD"),
    description: data.description ? String(data.description) : "",
    createdByUid: String(data.createdByUid ?? ""),
    startDate: toDate(data.startDate),
    status: (data.status as TournamentStatus) ?? "draft",
    createdAt: toDate(data.createdAt),
    updatedAt: toDate(data.updatedAt),
  };
};

const toJoinRequest = (id: string, data: Record<string, unknown>): JoinRequest => {
  return {
    id,
    tournamentId: String(data.tournamentId ?? ""),
    tournamentName: String(data.tournamentName ?? "Tournament"),
    userId: String(data.userId ?? ""),
    userName: String(data.userName ?? "Participant"),
    userEmail: String(data.userEmail ?? ""),
    foodPreference: (data.foodPreference as FoodPreference) ?? "other",
    foodPreferenceNotes: data.foodPreferenceNotes
      ? String(data.foodPreferenceNotes)
      : "",
    status: (data.status as JoinRequestStatus) ?? "pending",
    requestedAt: toDate(data.requestedAt),
    reviewedAt: toDate(data.reviewedAt),
    reviewedByUid: data.reviewedByUid ? String(data.reviewedByUid) : "",
  };
};

const toParticipant = (id: string, data: Record<string, unknown>): Participant => {
  return {
    id,
    tournamentId: String(data.tournamentId ?? ""),
    userId: String(data.userId ?? ""),
    userName: String(data.userName ?? "Participant"),
    userEmail: String(data.userEmail ?? ""),
    foodPreference: (data.foodPreference as FoodPreference) ?? "other",
    approvedAt: toDate(data.approvedAt),
  };
};

const requireAuthClient = () => {
  if (!auth) {
    throw new Error("Auth is only available in the browser.");
  }

  return auth;
};

export const registerUser = async (email: string, password: string) => {
  const authClient = requireAuthClient();
  const userCredential = await createUserWithEmailAndPassword(
    authClient,
    email,
    password,
  );
  return userCredential.user;
};

export const loginUser = async (email: string, password: string) => {
  const authClient = requireAuthClient();
  const userCredential = await signInWithEmailAndPassword(
    authClient,
    email,
    password,
  );
  return userCredential.user;
};

export const logoutUser = async () => {
  const authClient = requireAuthClient();
  await signOut(authClient);
};

export const getCurrentUser = (): User | null => {
  if (!auth) {
    return null;
  }

  return auth.currentUser;
};

export const isSignedIn = (): Promise<boolean> => {
  return new Promise((resolve) => {
    if (!auth) {
      resolve(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, (user) => {
      unsubscribe();
      resolve(!!user);
    });
  });
};

export const subscribeToAuthState = (
  callback: (user: User | null) => void,
): (() => void) => {
  if (!auth) {
    callback(null);
    return () => undefined;
  }

  return onAuthStateChanged(auth, callback);
};

export const upsertUserProfile = async (
  profile: Pick<UserProfile, "uid" | "email" | "fullName" | "phone">,
) => {
  const profileRef = doc(db, "users", profile.uid);
  await setDoc(
    profileRef,
    {
      uid: profile.uid,
      email: profile.email,
      fullName: profile.fullName,
      phone: profile.phone ?? "",
      updatedAt: serverTimestamp(),
      createdAt: serverTimestamp(),
    },
    { merge: true },
  );
};

export const getUserProfile = async (uid: string): Promise<UserProfile | null> => {
  const snapshot = await getDoc(doc(db, "users", uid));
  if (!snapshot.exists()) {
    return null;
  }

  const data = snapshot.data() as Record<string, unknown>;
  return {
    uid,
    email: String(data.email ?? ""),
    fullName: String(data.fullName ?? ""),
    phone: data.phone ? String(data.phone) : "",
    createdAt: toDate(data.createdAt),
    updatedAt: toDate(data.updatedAt),
  };
};

export const createTournament = async (input: {
  name: string;
  location: string;
  description?: string;
  startDate?: string;
  createdByUid: string;
}) => {
  const payload = {
    name: input.name.trim(),
    location: input.location.trim(),
    description: input.description?.trim() ?? "",
    startDate: input.startDate ? new Date(input.startDate) : null,
    createdByUid: input.createdByUid,
    status: "registration_open" as TournamentStatus,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  const docRef = await addDoc(collection(db, "tournaments"), payload);
  return docRef.id;
};

export const updateTournamentStatus = async (
  tournamentId: string,
  status: TournamentStatus,
) => {
  await updateDoc(doc(db, "tournaments", tournamentId), {
    status,
    updatedAt: serverTimestamp(),
  });
};

export const listTournaments = async (): Promise<Tournament[]> => {
  const tournamentsQuery = query(
    collection(db, "tournaments"),
    orderBy("createdAt", "desc"),
  );
  const snapshot = await getDocs(tournamentsQuery);
  return snapshot.docs.map((entry) =>
    toTournament(entry.id, entry.data() as Record<string, unknown>),
  );
};

export const getTournamentById = async (
  tournamentId: string,
): Promise<Tournament | null> => {
  const snapshot = await getDoc(doc(db, "tournaments", tournamentId));
  if (!snapshot.exists()) {
    return null;
  }

  return toTournament(snapshot.id, snapshot.data() as Record<string, unknown>);
};

export const listHomeTournaments = async (): Promise<HomeTournamentBuckets> => {
  const tournamentsQuery = query(
    collection(db, "tournaments"),
    orderBy("createdAt", "desc"),
    limit(25),
  );
  const snapshot = await getDocs(tournamentsQuery);
  const tournaments = snapshot.docs.map((entry) =>
    toTournament(entry.id, entry.data() as Record<string, unknown>),
  );

  const currentTournament =
    tournaments.find((entry) => entry.status === "active") ??
    tournaments.find((entry) => entry.status === "registration_open") ??
    null;

  const pastTournaments = tournaments.filter(
    (entry) => entry.status === "completed",
  );

  return {
    currentTournament,
    pastTournaments,
  };
};

export const submitJoinRequest = async (payload: {
  tournamentId: string;
  tournamentName: string;
  userId: string;
  userName: string;
  userEmail: string;
  foodPreference: FoodPreference;
  foodPreferenceNotes?: string;
}) => {
  const existingRequestQuery = query(
    collection(db, "joinRequests"),
    where("tournamentId", "==", payload.tournamentId),
    where("userId", "==", payload.userId),
  );

  const existingRequestSnapshot = await getDocs(existingRequestQuery);
  if (!existingRequestSnapshot.empty) {
    throw new Error("You already have a request for this tournament.");
  }

  const docRef = await addDoc(collection(db, "joinRequests"), {
    tournamentId: payload.tournamentId,
    tournamentName: payload.tournamentName,
    userId: payload.userId,
    userName: payload.userName,
    userEmail: payload.userEmail,
    foodPreference: payload.foodPreference,
    foodPreferenceNotes: payload.foodPreferenceNotes?.trim() ?? "",
    status: "pending" as JoinRequestStatus,
    requestedAt: serverTimestamp(),
  });

  return docRef.id;
};

export const listUserJoinRequests = async (
  userId: string,
): Promise<JoinRequest[]> => {
  const joinRequestQuery = query(
    collection(db, "joinRequests"),
    where("userId", "==", userId),
  );
  const snapshot = await getDocs(joinRequestQuery);
  return snapshot.docs
    .map((entry) => toJoinRequest(entry.id, entry.data() as Record<string, unknown>))
    .sort(
      (a, b) =>
        (b.requestedAt?.getTime() ?? 0) - (a.requestedAt?.getTime() ?? 0),
    );
};

export const listTournamentJoinRequests = async (
  tournamentId: string,
): Promise<JoinRequest[]> => {
  const joinRequestQuery = query(
    collection(db, "joinRequests"),
    where("tournamentId", "==", tournamentId),
  );

  const snapshot = await getDocs(joinRequestQuery);
  return snapshot.docs
    .map((entry) => toJoinRequest(entry.id, entry.data() as Record<string, unknown>))
    .sort(
      (a, b) =>
        (b.requestedAt?.getTime() ?? 0) - (a.requestedAt?.getTime() ?? 0),
    );
};

export const reviewJoinRequest = async (
  requestId: string,
  status: Exclude<JoinRequestStatus, "pending">,
  reviewerUid: string,
) => {
  const requestRef = doc(db, "joinRequests", requestId);
  const requestSnapshot = await getDoc(requestRef);
  if (!requestSnapshot.exists()) {
    throw new Error("Join request not found.");
  }

  const requestData = requestSnapshot.data() as Record<string, unknown>;

  await updateDoc(requestRef, {
    status,
    reviewedAt: serverTimestamp(),
    reviewedByUid: reviewerUid,
  });

  if (status === "approved") {
    const participantId = `${String(requestData.tournamentId)}_${String(requestData.userId)}`;
    await setDoc(
      doc(db, "participants", participantId),
      {
        tournamentId: String(requestData.tournamentId),
        userId: String(requestData.userId),
        userName: String(requestData.userName ?? "Participant"),
        userEmail: String(requestData.userEmail ?? ""),
        foodPreference: String(requestData.foodPreference ?? "other"),
        approvedAt: serverTimestamp(),
      },
      { merge: true },
    );
  }
};

export const listTournamentParticipants = async (
  tournamentId: string,
): Promise<Participant[]> => {
  const participantsQuery = query(
    collection(db, "participants"),
    where("tournamentId", "==", tournamentId),
  );
  const snapshot = await getDocs(participantsQuery);
  return snapshot.docs.map((entry) =>
    toParticipant(entry.id, entry.data() as Record<string, unknown>),
  );
};