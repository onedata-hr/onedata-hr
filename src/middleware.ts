import { NextRequest, NextResponse } from "next/server";
import {
  HR_SESSION_COOKIE_NAME,
  verifyHrSessionToken,
} from "@/lib/hrStandaloneSession";

const PUBLIC_HR_AUTH_PATHS = new Set([
  "/api/hr/auth/login",
  "/api/hr/auth/logout",
  "/api/hr/auth/session",
]);

function applySecurityHeaders(res: NextResponse, pathname: string): NextResponse {
  res.headers.set("X-Content-Type-Options", "nosniff");
  res.headers.set("X-Frame-Options", "SAMEORIGIN");
  res.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");

  if (pathname === "/" || pathname.startsWith("/hr") || pathname.startsWith("/api/hr/")) {
    res.headers.set("Cache-Control", "no-store, no-cache, must-revalidate, private");
    res.headers.set("X-Robots-Tag", "noindex, nofollow");
  }
  return res;
}

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (pathname.endsWith(".map")) {
    return new NextResponse(null, { status: 404 });
  }

  if (pathname.startsWith("/_next/")) {
    return NextResponse.next();
  }

  const cleanHeaders = new Headers(req.headers);
  cleanHeaders.delete("x-hr-uid");
  cleanHeaders.delete("x-hr-role-code");
  cleanHeaders.delete("x-hr-login-id");

  if (pathname.startsWith("/api/hr/") && !PUBLIC_HR_AUTH_PATHS.has(pathname)) {
    const token = req.cookies.get(HR_SESSION_COOKIE_NAME)?.value;
    const session = await verifyHrSessionToken(token);
    if (!session) {
      const unauth = NextResponse.json(
        { success: false, error: "HR 웹앱 인증 세션이 필요합니다." },
        { status: 401 }
      );
      return applySecurityHeaders(unauth, pathname);
    }

    cleanHeaders.set("x-hr-uid", String(session.uid));
    cleanHeaders.set("x-hr-role-code", String(session.roleCode));
    cleanHeaders.set("x-hr-login-id", String(session.loginId));

    const res = NextResponse.next({ request: { headers: cleanHeaders } });
    return applySecurityHeaders(res, pathname);
  }

  const res = NextResponse.next({ request: { headers: cleanHeaders } });
  return applySecurityHeaders(res, pathname);
}

export const config = {
  matcher: ["/((?!_next/image|favicon.ico).*)"],
};
