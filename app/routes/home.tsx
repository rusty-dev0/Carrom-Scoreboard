import type { Route } from "./+types/home";
import { Link } from "react-router";
import { useEffect, useState } from "react";
import { useAuthSession } from "~/src/auth";
import type { HomeTournamentBuckets } from "~/src/domain";
import { listHomeTournaments } from "~/src/firebase";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "CACA | Capital Area Carrom Association" },
    {
      name: "description",
      content:
        "Capital Area Carrom Association tournaments, registration, approvals, and live event updates.",
    },
  ];
}

export default function Home() {
  const { user, isAdmin } = useAuthSession();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [buckets, setBuckets] = useState<HomeTournamentBuckets>({
    currentTournament: null,
    pastTournaments: [],
  });

  useEffect(() => {
    let mounted = true;

    const load = async () => {
      try {
        const nextBuckets = await listHomeTournaments();
        if (mounted) {
          setBuckets(nextBuckets);
        }
      } catch (loadError) {
        if (mounted) {
          const message =
            loadError instanceof Error
              ? loadError.message
              : "Could not load tournaments right now.";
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
  }, []);

  return (
    <main className="mx-auto max-w-6xl px-4 pb-10 pt-8 md:px-6 lg:px-8">
      <section className="hero-panel grid gap-6 rounded-3xl p-5 md:grid-cols-[1.5fr_1fr] md:p-8">
        <div>
          <p className="hero-eyebrow">Capital Area Carrom Association</p>
          <h1 className="hero-title">CACA Tournament Hub</h1>
          <p className="hero-subtitle">
            Register, request entry, track tournament progress, and manage rounds
            from one place.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            {user ? (
              <Link className="btn-solid" to="/my-requests">
                My Join Requests
              </Link>
            ) : (
              <>
                <Link className="btn-solid" to="/register">
                  Create Account
                </Link>
                <Link className="btn-outline" to="/login">
                  Login
                </Link>
              </>
            )}
            {isAdmin ? (
              <Link className="btn-outline" to="/admin/tournaments/new">
                Create Tournament
              </Link>
            ) : null}
          </div>
        </div>

        <div className="image-slot">
          <div className="image-slot-inner">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-700">
              Hero Image Slot
            </p>
            <p className="mt-3 text-sm text-slate-600">
              Place your CACA banner or latest tournament photo here.
            </p>
          </div>
        </div>
      </section>

      <section className="mt-8 grid gap-6 md:grid-cols-[1.4fr_1fr]">
        <article className="panel">
          <h2 className="panel-title">Current Tournament</h2>
          {loading ? <p>Loading current tournament...</p> : null}
          {error ? <p className="text-red-700">{error}</p> : null}

          {!loading && !error ? (
            buckets.currentTournament ? (
              <div className="card-highlight mt-4">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-teal-800">
                  {buckets.currentTournament.status.replace("_", " ")}
                </p>
                <h3 className="mt-2 text-2xl font-bold text-slate-900">
                  {buckets.currentTournament.name}
                </h3>
                <p className="mt-2 text-slate-700">
                  {buckets.currentTournament.location}
                </p>
                <Link
                  className="btn-solid mt-5 inline-flex"
                  to={`/tournaments/${buckets.currentTournament.id}`}
                >
                  View Tournament
                </Link>
              </div>
            ) : (
              <p className="mt-4 text-slate-700">
                No tournament is active right now. Check back soon.
              </p>
            )
          ) : null}
        </article>

        <aside className="panel">
          <h2 className="panel-title">Quick Actions</h2>
          <div className="mt-4 flex flex-col gap-3">
            <Link className="quick-link" to="/my-requests">
              Track join requests
            </Link>
            <Link className="quick-link" to="/login">
              Participant login
            </Link>
            <Link className="quick-link" to="/register">
              Participant registration
            </Link>
            {isAdmin ? (
              <Link className="quick-link" to="/admin/tournaments/new">
                Admin: create tournament
              </Link>
            ) : null}
          </div>
        </aside>
      </section>

      <section className="panel mt-6">
        <h2 className="panel-title">Past Rolling Tournaments</h2>
        {loading ? <p className="mt-3">Loading archived tournaments...</p> : null}
        {!loading && buckets.pastTournaments.length === 0 ? (
          <p className="mt-3 text-slate-700">No past tournaments yet.</p>
        ) : null}

        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {buckets.pastTournaments.map((tournament) => (
            <Link
              className="archive-card"
              key={tournament.id}
              to={`/tournaments/${tournament.id}`}
            >
              <h3 className="text-lg font-semibold text-slate-900">
                {tournament.name}
              </h3>
              <p className="mt-1 text-sm text-slate-700">{tournament.location}</p>
              <p className="mt-3 text-xs font-semibold uppercase tracking-[0.18em] text-slate-600">
                Completed
              </p>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
