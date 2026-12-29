import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { addNextPath, getNextPath } from "@/features/auth/next-path";

const openPaths = ["/join", "/api/photos"];
const loginPaths = ["/login", "/signup"];

function sendWithoutLogin(request: NextRequest) {
  const headers = new Headers(request.headers);
  headers.delete("cookie");
  return NextResponse.next({ request: { headers } });
}

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll(newCookies, headers) {
          newCookies.forEach(({ name, value }) =>
            request.cookies.set(name, value),
          );
          response = NextResponse.next({ request, headers });
          newCookies.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options),
          );
        },
      },
    },
  );

  function goTo(path: string) {
    const redirect = NextResponse.redirect(new URL(path, request.url));
    response.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie));
    redirect.headers.set("Cache-Control", "no-store");
    return redirect;
  }

  const { data } = await supabase.auth.getUser();
  const isLoggedIn = Boolean(data.user?.email);
  const { pathname, searchParams } = request.nextUrl;

  if (loginPaths.includes(pathname))
    return isLoggedIn ? goTo(getNextPath(searchParams.get("next"))) : response;

  const isOpen = openPaths.some((path) => pathname.startsWith(path));
  if (!isLoggedIn && !isOpen) {
    if (request.headers.has("next-action")) return sendWithoutLogin(request);
    return goTo(addNextPath("/login", getNextPath(pathname)));
  }

  return response;
}

export const config = {
  matcher: [
    "/trips/:path*",
    "/api/:path*",
    "/join/:path*",
    "/profile",
    "/login",
    "/signup",
  ],
};
