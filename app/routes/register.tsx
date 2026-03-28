import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router";
import { registerUser, upsertUserProfile } from "~/src/firebase";

export function meta() {
  return [{ title: "Register | CACA" }];
}

export default function RegisterRoute() {
  const navigate = useNavigate();
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setSubmitting(true);

    try {
      const user = await registerUser(email.trim(), password);
      await upsertUserProfile({
        uid: user.uid,
        email: user.email ?? email.trim(),
        fullName: fullName.trim(),
        phone: phone.trim(),
      });
      navigate("/");
    } catch (registerError) {
      const message =
        registerError instanceof Error
          ? registerError.message
          : "Unable to create account right now.";
      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="auth-layout">
      <section className="auth-panel">
        <h1 className="auth-title">Participant Registration</h1>
        <p className="auth-subtitle">
          Create your CACA account to request entry into tournaments.
        </p>

        <form className="auth-form" onSubmit={onSubmit}>
          <label>
            Full name
            <input
              className="field"
              onChange={(event) => setFullName(event.target.value)}
              required
              type="text"
              value={fullName}
            />
          </label>

          <label>
            Phone (optional)
            <input
              className="field"
              onChange={(event) => setPhone(event.target.value)}
              type="tel"
              value={phone}
            />
          </label>

          <label>
            Email
            <input
              autoComplete="email"
              className="field"
              onChange={(event) => setEmail(event.target.value)}
              required
              type="email"
              value={email}
            />
          </label>

          <label>
            Password
            <input
              autoComplete="new-password"
              className="field"
              minLength={6}
              onChange={(event) => setPassword(event.target.value)}
              required
              type="password"
              value={password}
            />
          </label>

          <label>
            Confirm password
            <input
              autoComplete="new-password"
              className="field"
              minLength={6}
              onChange={(event) => setConfirmPassword(event.target.value)}
              required
              type="password"
              value={confirmPassword}
            />
          </label>

          {error ? <p className="form-error">{error}</p> : null}

          <button className="btn-solid" disabled={submitting} type="submit">
            {submitting ? "Creating account..." : "Create account"}
          </button>
        </form>

        <p className="mt-4 text-sm text-slate-700">
          Already registered? <Link to="/login">Sign in</Link>.
        </p>
      </section>
    </main>
  );
}
