import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";

const ADMIN_ROLES = ["admin", "super_admin"];

/** Areas that need an account, and the token roles (from the custom access token hook) each accepts. */
const protectedAreas: { prefix: string; roles: string[] | "any" }[] = [
  { prefix: "/admin", roles: ADMIN_ROLES },
  { prefix: "/mentor", roles: ["mentor"] },
  { prefix: "/dashboard", roles: "any" },
];

function roleHome(role: unknown): string {
  if (typeof role === "string" && ADMIN_ROLES.includes(role)) return "/admin";
  if (role === "mentor") return "/mentor";
  return "/dashboard";
}

/**
 * Keeps the Supabase session fresh and turns away visitors from dashboards they can't use
 * before anything renders. This is the fast first check; each dashboard layout checks the
 * database role again, and Row Level Security guards the data itself.
 */
export async function proxy(request: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return NextResponse.next({ request });

  let response = NextResponse.next({ request });

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(cookiesToSet, headers) {
        for (const { name, value } of cookiesToSet) request.cookies.set(name, value);
        response = NextResponse.next({ request });
        for (const { name, value, options } of cookiesToSet) response.cookies.set(name, value, options);
        for (const [name, value] of Object.entries(headers ?? {})) response.headers.set(name, value);
      },
    },
  });

  // Validates the token and refreshes it when needed. Do not remove.
  const { data } = await supabase.auth.getClaims();
  let claims = data?.claims;

  const { pathname, search } = request.nextUrl;
  const area = protectedAreas.find(({ prefix }) => pathname === prefix || pathname.startsWith(`${prefix}/`));
  if (!area) return response;

  const redirectTo = (target: string) => {
    const redirect = NextResponse.redirect(new URL(target, request.url));
    for (const cookie of response.cookies.getAll()) redirect.cookies.set(cookie);
    return redirect;
  };

  if (!claims?.sub) return redirectTo(`/login?next=${encodeURIComponent(pathname + search)}`);

  // A token without the claim (hook switched off) is left to the layout, which reads the database.
  let tokenRole = claims.user_role;
  if (area.roles !== "any" && typeof tokenRole === "string" && !area.roles.includes(tokenRole)) {
    // The role may have changed since this token was issued (a mentor application was
    // approved, a mentor was paused). Get a fresh token once before turning them away.
    const { data: fresh } = await supabase.auth.refreshSession();
    if (fresh.session) {
      const { data: again } = await supabase.auth.getClaims();
      claims = again?.claims ?? claims;
      tokenRole = claims.user_role;
    }
    if (typeof tokenRole === "string" && !area.roles.includes(tokenRole)) {
      return redirectTo(roleHome(tokenRole));
    }
  }

  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|icon.svg|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)"],
};
