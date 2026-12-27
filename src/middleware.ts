import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { ROUTES_LINKS } from '@/utils/constants';

// Verifica si un JWT estándar (header.payload.signature) ya expiró (compatible con Edge Runtime)
const isJwtExpired = (token: string): boolean => {
    const parts = token.split('.');
    // Si es token mock de desarrollo (no tiene 3 segmentos JWT), no lo invalida aquí
    if (parts.length !== 3) return false;

    try {
        const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
        const payload = JSON.parse(atob(base64)) as { exp?: number };
        if (typeof payload.exp !== 'number') return false;
        return payload.exp * 1000 <= Date.now();
    } catch {
        return true;
    }
};

export function middleware(request: NextRequest) {
    const token = request.cookies.get('auth_token')?.value;
    const { pathname } = request.nextUrl;
    const hasValidSession = Boolean(token) && !isJwtExpired(token!);

    // 1. Proteger rutas del panel de administración
    if (pathname.startsWith('/admin') && !hasValidSession) {
        const loginUrl = new URL(ROUTES_LINKS.signin_route, request.url);
        loginUrl.searchParams.set('from', pathname);
        const response = NextResponse.redirect(loginUrl);
        if (token) {
            response.cookies.delete('auth_token');
        }
        return response;
    }

    // 2. Si ya está autenticado con sesión vigente, evitar que vuelva a entrar a /auth
    if (pathname.startsWith('/auth') && hasValidSession) {
        return NextResponse.redirect(new URL(ROUTES_LINKS.admin_route, request.url));
    }

    return NextResponse.next();
}

export const config = {
    matcher: ['/admin/:path*', '/auth/:path*'],
};
