import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { useAuthSession } from "~/src/auth";
import type { JoinRequest } from "~/src/domain";
import { listTournamentJoinRequests, reviewJoinRequest } from "~/src/firebase";

export function meta() {
  return [{ title: "Tournament Requests | CACA Admin" }];
}

const dateText = (value?: Date | null) => {
  if (!value) {
    return "-";
  }

  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(value);
};

export default function AdminTournamentRequestsRoute() {
  const { tournamentId } = useParams();
  const { user, loading, isAdmin } = useAuthSession();
  const [requests, setRequests] = useState<JoinRequest[]>([]);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [workingRequestId, setWorkingRequestId] = useState("");

  const loadRequests = async () => {
    if (!tournamentId) {
      setError("Tournament ID is missing.");
      setIsLoading(false);
      return;
    }

    setIsLoading(true);

    try {
      const nextRequests = await listTournamentJoinRequests(tournamentId);
      setRequests(nextRequests);
    } catch (loadError) {
      const message =
        loadError instanceof Error
          ? loadError.message
          : "Could not load join requests.";
      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void loadRequests();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tournamentId]);

  const review = async (requestId: string, status: "approved" | "rejected") => {
    if (!user) {
      return;
    }

    setWorkingRequestId(requestId);
    try {
      await reviewJoinRequest(requestId, status, user.uid);
      await loadRequests();
    } catch (reviewError) {
      const message =
        reviewError instanceof Error ? reviewError.message : "Could not update request.";
      setError(message);
    } finally {
      setWorkingRequestId("");
    }
  };

  if (loading) {
    return <main className="page-wrap">Checking admin access...</main>;
  }

  if (!user || !isAdmin) {
    return (
      <main className="page-wrap">
        <section className="panel">
          <h1 className="panel-title">Admin Access Required</h1>
          <p className="mt-3 text-slate-700">
            Sign in as the configured admin account to review join requests.
          </p>
          <Link className="btn-outline mt-4 inline-flex" to="/">
            Back to home
          </Link>
        </section>
      </main>
    );
  }

  return (
    <main className="page-wrap">
      <section className="panel">
        <p>
          <Link className="text-sm font-semibold text-teal-700 underline" to="/">
            Back to home
          </Link>
        </p>
        <h1 className="panel-title mt-3">Tournament Join Requests</h1>

        {isLoading ? <p className="mt-3">Loading requests...</p> : null}
        {error ? <p className="form-error mt-3">{error}</p> : null}
        {!isLoading && requests.length === 0 ? (
          <p className="mt-3 text-slate-700">No requests have been submitted yet.</p>
        ) : null}

        <div className="mt-4 grid gap-3">
          {requests.map((request) => (
            <article className="archive-card" key={request.id}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-semibold text-slate-900">{request.userName}</h2>
                  <p className="text-sm text-slate-700">{request.userEmail}</p>
                </div>
                <span className="status-pill">{request.status}</span>
              </div>

              <p className="mt-2 text-sm text-slate-700">
                Food: {request.foodPreference}
                {request.foodPreferenceNotes ? ` (${request.foodPreferenceNotes})` : ""}
              </p>
              <p className="mt-1 text-sm text-slate-700">
                Submitted: {dateText(request.requestedAt)}
              </p>

              {request.status === "pending" ? (
                <div className="mt-4 flex gap-2">
                  <button
                    className="btn-solid"
                    disabled={workingRequestId === request.id}
                    onClick={() => void review(request.id, "approved")}
                    type="button"
                  >
                    Approve
                  </button>
                  <button
                    className="btn-outline"
                    disabled={workingRequestId === request.id}
                    onClick={() => void review(request.id, "rejected")}
                    type="button"
                  >
                    Reject
                  </button>
                </div>
              ) : null}
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
