import { useEffect, useState } from "react";
import { Link } from "react-router";
import { useAuthSession } from "~/src/auth";
import type { JoinRequest } from "~/src/domain";
import { listUserJoinRequests } from "~/src/firebase";

export function meta() {
  return [{ title: "My Requests | CACA" }];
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

export default function MyRequestsRoute() {
  const { user, loading } = useAuthSession();
  const [requests, setRequests] = useState<JoinRequest[]>([]);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    const load = async () => {
      if (!user) {
        setIsLoading(false);
        return;
      }

      try {
        const nextRequests = await listUserJoinRequests(user.uid);
        if (mounted) {
          setRequests(nextRequests);
        }
      } catch (loadError) {
        if (mounted) {
          const message =
            loadError instanceof Error
              ? loadError.message
              : "Could not load join requests.";
          setError(message);
        }
      } finally {
        if (mounted) {
          setIsLoading(false);
        }
      }
    };

    void load();

    return () => {
      mounted = false;
    };
  }, [user]);

  if (loading) {
    return <main className="page-wrap">Checking your session...</main>;
  }

  if (!user) {
    return (
      <main className="page-wrap">
        <section className="panel">
          <h1 className="panel-title">My Join Requests</h1>
          <p className="mt-3">Please sign in to see your request history.</p>
          <Link className="btn-solid mt-4 inline-flex" to="/login">
            Go to login
          </Link>
        </section>
      </main>
    );
  }

  return (
    <main className="page-wrap">
      <section className="panel">
        <h1 className="panel-title">My Join Requests</h1>
        {isLoading ? <p className="mt-4">Loading requests...</p> : null}
        {error ? <p className="form-error mt-3">{error}</p> : null}
        {!isLoading && requests.length === 0 ? (
          <p className="mt-3">No requests yet. Browse available tournaments on home.</p>
        ) : null}

        <div className="mt-4 grid gap-3">
          {requests.map((request) => (
            <article className="archive-card" key={request.id}>
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-lg font-semibold text-slate-900">
                  {request.tournamentName}
                </h2>
                <span className="status-pill">{request.status}</span>
              </div>
              <p className="mt-2 text-sm text-slate-700">
                Requested: {dateText(request.requestedAt)}
              </p>
              <p className="mt-1 text-sm text-slate-700">
                Food preference: {request.foodPreference}
              </p>
              <Link
                className="mt-3 inline-flex text-sm font-semibold text-teal-700 underline"
                to={`/tournaments/${request.tournamentId}`}
              >
                View tournament
              </Link>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
