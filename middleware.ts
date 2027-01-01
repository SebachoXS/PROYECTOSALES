import { NextResponse, type NextRequest } from "next/server";
import { verificarToken } from "@/lib/auth/token";

const COOKIE_SESION = "sesion";

export function crearUrlLogin(request: NextRequest): URL {
  return new URL("/login", process.env.RENDER_EXTERNAL_URL ?? request.url);
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (
    pathname.startsWith("/login") ||
    pathname.startsWith("/api/v1") ||
    pathname.startsWith("/_next") ||
    pathname.startsWith("/favicon") ||
    pathname.endsWith(".ico") ||
    pathname.endsWith(".svg")
  ) {
    const encabezados = new Headers(request.headers);
    encabezados.set("x-ruta", pathname);
    return NextResponse.next({ request: { headers: encabezados } });
  }

  const token = request.cookies.get(COOKIE_SESION)?.value;

  if (!token) {
    return NextResponse.redirect(crearUrlLogin(request));
  }

  const resultado = await verificarToken(token);

  if (!resultado.valido) {
    return NextResponse.redirect(crearUrlLogin(request));
  }

  const encabezados = new Headers(request.headers);
  encabezados.set("x-ruta", pathname);
  return NextResponse.next({ request: { headers: encabezados } });
}

export const config = {
  matcher: ["/((?!api/v1|_next/static|_next/image|favicon.ico).*)"],
};
