import { useEffect, useState, type FormEvent } from "react";
import { Link, useParams } from "react-router";
import { useAuthSession } from "~/src/auth";
import type { FoodPreference, Participant, Tournament } from "~/src/domain";
import {
  getTournamentById,
  getUserProfile,
  listTournamentParticipants,
  submitJoinRequest,
} from "~/src/firebase";

export function meta() {
  return [{ title: "Tournament Details | CACA" }];
}

const dateText = (value?: Date | null) => {
  if (!value) {
    return "TBD";
  }

  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "full",
    timeStyle: "short",
  }).format(value);
};

export default function TournamentDetailsRoute() {
  const { tournamentId } = useParams();
  const { user } = useAuthSession();
  const [tournament, setTournament] = useState<Tournament | null>(null);
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [joinMessage, setJoinMessage] = useState("");
  const [foodPreference, setFoodPreference] = useState<FoodPreference>("veg");
  const [foodPreferenceNotes, setFoodPreferenceNotes] = useState("");
  const [joinSubmitting, setJoinSubmitting] = useState(false);

  useEffect(() => {
    let mounted = true;

    const load = async () => {
      if (!tournamentId) {
        setError("Tournament ID is missing.");
        setLoading(false);
        return;
      }

      try {
        const [nextTournament, nextParticipants] = await Promise.all([
          getTournamentById(tournamentId),
          listTournamentParticipants(tournamentId),
        ]);

        if (!mounted) {
          return;
        }

        setTournament(nextTournament);
        setParticipants(nextParticipants);

        if (!nextTournament) {
          setError("Tournament not found.");
        }
      } catch (loadError) {
        if (mounted) {
          const message =
            loadError instanceof Error
              ? loadError.message
              : "Could not load tournament details.";
          setError(message);
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    void load();

    return () => {
      mounted = false;
    };
  }, [tournamentId]);

  const onJoin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setJoinMessage("");

    if (!user || !tournament) {
      setJoinMessage("Please sign in first.");
      return;
    }

    setJoinSubmitting(true);
    try {
      const userProfile = await getUserProfile(user.uid);
      const userName = userProfile?.fullName || user.email || "Participant";

      await submitJoinRequest({
        tournamentId: tournament.id,
        tournamentName: tournament.name,
        userId: user.uid,
        userName,
        userEmail: user.email ?? "",
        foodPreference,
        foodPreferenceNotes,
      });
      setJoinMessage("Join request sent. Waiting for admin approval.");
    } catch (joinError) {
      const message =
        joinError instanceof Error
          ? joinError.message
          : "Could not submit join request.";
      setJoinMessage(message);
    } finally {
      setJoinSubmitting(false);
    }
  };

  return (
    <main className="page-wrap">
      <section className="panel">
        <p>
          <Link className="text-sm font-semibold text-teal-700 underline" to="/">
            Back to home
          </Link>
        </p>

        {loading ? <p className="mt-4">Loading tournament...</p> : null}
        {error ? <p className="form-error mt-4">{error}</p> : null}

        {tournament ? (
          <>
            <h1 className="panel-title mt-3">{tournament.name}</h1>
            <p className="mt-1 text-slate-700">{tournament.location}</p>
            <p className="mt-1 text-sm text-slate-700">
              Starts: {dateText(tournament.startDate)}
            </p>
            <p className="mt-1 text-sm uppercase tracking-[0.16em] text-slate-600">
              Status: {tournament.status.replace("_", " ")}
            </p>

            <p className="mt-4 text-slate-800">
              {tournament.description || "Tournament description will be updated by admin."}
            </p>

            <div className="mt-6 grid gap-6 md:grid-cols-[1.2fr_1fr]">
              <article className="rounded-2xl border border-slate-200 p-4">
                <h2 className="text-lg font-semibold text-slate-900">Participants</h2>
                {participants.length === 0 ? (
                  <p className="mt-2 text-slate-700">No approved participants yet.</p>
                ) : (
                  <ul className="mt-3 space-y-2">
                    {participants.map((participant) => (
                      <li key={participant.id}>
                        <span className="font-medium text-slate-900">
                          {participant.userName}
                        </span>
                        <span className="ml-2 text-sm text-slate-600">
                          ({participant.foodPreference})
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </article>

              <article className="rounded-2xl border border-slate-200 p-4">
                <h2 className="text-lg font-semibold text-slate-900">Request to Join</h2>
                {!user ? (
                  <p className="mt-2 text-sm text-slate-700">
                    Please <Link to="/login">login</Link> to request participation.
                  </p>
                ) : (
                  <form className="auth-form mt-3" onSubmit={onJoin}>
                    <label>
                      Food preference
                      <select
                        className="field"
                        onChange={(event) =>
                          setFoodPreference(event.target.value as FoodPreference)
                        }
                        value={foodPreference}
                      >
                        <option value="veg">Vegetarian</option>
                        <option value="non_veg">Non-vegetarian</option>
                        <option value="vegan">Vegan</option>
                        <option value="other">Other</option>
                      </select>
                    </label>

                    <label>
                      Notes (optional)
                      <textarea
                        className="field min-h-24"
                        onChange={(event) => setFoodPreferenceNotes(event.target.value)}
                        placeholder="Allergies, meal details, or anything helpful"
                        value={foodPreferenceNotes}
                      />
                    </label>

                    <button
                      className="btn-solid"
                      disabled={joinSubmitting || tournament.status === "completed"}
                      type="submit"
                    >
                      {joinSubmitting ? "Submitting..." : "Request approval"}
                    </button>
                  </form>
                )}

                {joinMessage ? <p className="mt-3 text-sm text-slate-700">{joinMessage}</p> : null}
              </article>
            </div>
          </>
        ) : null}
      </section>
    </main>
  );
}
