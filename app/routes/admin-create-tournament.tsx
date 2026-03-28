import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router";
import { useAuthSession } from "~/src/auth";
import { createTournament } from "~/src/firebase";

export function meta() {
  return [{ title: "Create Tournament | CACA Admin" }];
}

export default function AdminCreateTournamentRoute() {
  const navigate = useNavigate();
  const { user, loading, isAdmin } = useAuthSession();
  const [name, setName] = useState("");
  const [location, setLocation] = useState("");
  const [startDate, setStartDate] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!user) {
      setError("You must be signed in.");
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      const tournamentId = await createTournament({
        name,
        location,
        startDate,
        description,
        createdByUid: user.uid,
      });
      navigate(`/tournaments/${tournamentId}`);
    } catch (submitError) {
      const message =
        submitError instanceof Error
          ? submitError.message
          : "Could not create tournament.";
      setError(message);
    } finally {
      setSubmitting(false);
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
            You are signed out or not authorized as the tournament admin.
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
        <h1 className="panel-title">Create Tournament</h1>
        <p className="mt-2 text-slate-700">
          New tournaments open in registration mode so participants can request
          entry.
        </p>

        <form className="auth-form mt-5" onSubmit={onSubmit}>
          <label>
            Tournament name
            <input
              className="field"
              onChange={(event) => setName(event.target.value)}
              required
              type="text"
              value={name}
            />
          </label>

          <label>
            Location
            <input
              className="field"
              onChange={(event) => setLocation(event.target.value)}
              required
              type="text"
              value={location}
            />
          </label>

          <label>
            Start date (optional)
            <input
              className="field"
              onChange={(event) => setStartDate(event.target.value)}
              type="datetime-local"
              value={startDate}
            />
          </label>

          <label>
            Description
            <textarea
              className="field min-h-28"
              onChange={(event) => setDescription(event.target.value)}
              value={description}
            />
          </label>

          {error ? <p className="form-error">{error}</p> : null}

          <button className="btn-solid" disabled={submitting} type="submit">
            {submitting ? "Creating..." : "Create tournament"}
          </button>
        </form>
      </section>
    </main>
  );
}
