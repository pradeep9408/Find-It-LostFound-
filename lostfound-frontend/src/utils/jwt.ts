import type { AuthUser, JwtPayload, Role } from '../types';

/**
 * Decode a JWT token without verifying the signature.
 * Signature verification happens server-side.
 */
export function decodeToken(token: string): JwtPayload | null {
  try {
    const base64Payload = token.split('.')[1];
    const decoded = atob(base64Payload.replace(/-/g, '+').replace(/_/g, '/'));
    return JSON.parse(decoded) as JwtPayload;
  } catch {
    return null;
  }
}

export function isTokenExpired(token: string): boolean {
  const payload = decodeToken(token);
  if (!payload) return true;
  return Date.now() >= payload.exp * 1000;
}

export function getAuthUserFromToken(token: string): AuthUser | null {
  const payload = decodeToken(token);
  if (!payload) return null;

  // The backend embeds the role as "USER" or "ADMIN" (raw enum name).
  // Normalise: strip "ROLE_" prefix if present, then uppercase.
  const rawRole: string = (payload as any).role ?? '';
  const normalised = rawRole.replace(/^ROLE_/i, '').toUpperCase();
  const role: Role = normalised === 'ADMIN' ? 'ADMIN' : 'USER';

  return {
    email: payload.sub,
    role,
  };
}
