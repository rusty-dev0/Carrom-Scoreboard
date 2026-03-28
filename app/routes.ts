import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
    index("routes/home.tsx"),
    route("login", "routes/login.tsx"),
    route("register", "routes/register.tsx"),
    route("my-requests", "routes/my-requests.tsx"),
    route("tournaments/:tournamentId", "routes/tournament-details.tsx"),
    route("admin/tournaments/new", "routes/admin-create-tournament.tsx"),
    route(
        "admin/tournaments/:tournamentId/requests",
        "routes/admin-tournament-requests.tsx",
    ),
] satisfies RouteConfig;
