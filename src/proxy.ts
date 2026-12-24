import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getDashboardPathForRole, isUserRole, type UserRole } from "@/lib/auth";

const PROTECTED_PREFIXES: { prefix: string; role: UserRole }[] = [
  { prefix: "/student", role: "student" },
  { prefix: "/mentor", role: "mentor" },
  { prefix: "/admin", role: "core_admin" },
];

export async function proxy(request: NextRequest) {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  const { pathname } = request.nextUrl;
  const matchedRoute = PROTECTED_PREFIXES.find(
    (entry) => pathname === entry.prefix || pathname.startsWith(`${entry.prefix}/`)
  );

  // Preview Mode: when Supabase env vars are not configured yet, allow viewing all frontend dashboards.
  if (!supabaseUrl || !supabaseAnonKey) {
    return NextResponse.next();
  }

  let response = NextResponse.next({ request });

  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value)
        );
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options)
        );
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const rawRole = user?.app_metadata?.role;
  const userRole: UserRole | null = isUserRole(rawRole) ? rawRole : null;

  // Redirect authenticated users away from /login straight to their dashboard
  if (pathname === "/login" && user && userRole) {
    return NextResponse.redirect(
      new URL(getDashboardPathForRole(userRole), request.url)
    );
  }

  if (matchedRoute) {
    if (!user) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("next", pathname);
      return NextResponse.redirect(loginUrl);
    }

    // Core Admin can also preview other areas; everyone else must match their role.
    if (userRole !== matchedRoute.role && userRole !== "core_admin") {
      return NextResponse.redirect(new URL("/unauthorized", request.url));
    }
  }

  return response;
}

export const config = {
  matcher: ["/student/:path*", "/mentor/:path*", "/admin/:path*", "/login"],
};
