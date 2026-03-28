import {
  Link,
  isRouteErrorResponse,
  Links,
  Meta,
  NavLink,
  Outlet,
  Scripts,
  ScrollRestoration,
} from "react-router";
import { useState } from "react";

import type { Route } from "./+types/root";
import "./app.css";
import { useAuthSession } from "~/src/auth";
import { logoutUser } from "~/src/firebase";

export const links: Route.LinksFunction = () => [
  { rel: "preconnect", href: "https://fonts.googleapis.com" },
  {
    rel: "preconnect",
    href: "https://fonts.gstatic.com",
    crossOrigin: "anonymous",
  },
  {
    rel: "stylesheet",
    href: "https://fonts.googleapis.com/css2?family=Inter:ital,opsz,wght@0,14..32,100..900;1,14..32,100..900&family=Space+Grotesk:wght@300..700&display=swap",
  },
];

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <Meta />
        <Links />
      </head>
      <body>
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  const { user, isAdmin, loading } = useAuthSession();
  const [loggingOut, setLoggingOut] = useState(false);

  const onLogout = async () => {
    setLoggingOut(true);
    try {
      await logoutUser();
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="site-header">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 md:px-6 lg:px-8">
          <Link className="brand-mark" to="/">
            CACA
          </Link>

          <nav className="flex flex-wrap items-center gap-3 text-sm font-medium">
            <NavLink className="nav-link" to="/">
              Home
            </NavLink>
            {user ? (
              <NavLink className="nav-link" to="/my-requests">
                My Requests
              </NavLink>
            ) : null}
            {isAdmin ? (
              <NavLink className="nav-link" to="/admin/tournaments/new">
                Admin
              </NavLink>
            ) : null}
            {!loading && !user ? (
              <>
                <NavLink className="nav-link" to="/login">
                  Login
                </NavLink>
                <NavLink className="nav-link" to="/register">
                  Register
                </NavLink>
              </>
            ) : null}
          </nav>

          <div className="flex min-w-40 justify-end">
            {user ? (
              <div className="flex items-center gap-2">
                <span className="hidden text-xs text-slate-700 md:inline">
                  {user.email}
                </span>
                <button
                  className="btn-outline"
                  disabled={loggingOut}
                  onClick={() => void onLogout()}
                  type="button"
                >
                  {loggingOut ? "Signing out..." : "Sign out"}
                </button>
              </div>
            ) : (
              <span className="text-xs text-slate-600">Public browsing mode</span>
            )}
          </div>
        </div>
      </header>

      <Outlet />
    </div>
  );
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  let message = "Oops!";
  let details = "An unexpected error occurred.";
  let stack: string | undefined;

  if (isRouteErrorResponse(error)) {
    message = error.status === 404 ? "404" : "Error";
    details =
      error.status === 404
        ? "The requested page could not be found."
        : error.statusText || details;
  } else if (import.meta.env.DEV && error && error instanceof Error) {
    details = error.message;
    stack = error.stack;
  }

  return (
    <main className="pt-16 p-4 container mx-auto">
      <h1>{message}</h1>
      <p>{details}</p>
      {stack && (
        <pre className="w-full p-4 overflow-x-auto">
          <code>{stack}</code>
        </pre>
      )}
    </main>
  );
}
