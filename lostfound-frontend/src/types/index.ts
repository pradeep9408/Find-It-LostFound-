// ─── Auth ────────────────────────────────────────────────────────────────────

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
}

export interface AuthResponse {
  token: string;
}

// ─── User ────────────────────────────────────────────────────────────────────

export type Role = 'USER' | 'ADMIN';

export interface User {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  role: Role;
  active: boolean;   // matches UserResponseDto field name
}

// Decoded JWT payload shape
export interface JwtPayload {
  sub: string;       // email
  role?: string;
  iat: number;
  exp: number;
}

export interface AuthUser {
  email: string;
  role: Role;
}

// ─── Images ──────────────────────────────────────────────────────────────────

export interface ImageResponse {
  id: number;
  imageUrl: string;
  originalFileName: string;
  contentType: string;
  fileSize: number;
  uploadedAt: string;
}

// ─── Lost Items ──────────────────────────────────────────────────────────────

export type LostItemStatus = 'OPEN' | 'CLAIMED' | 'CLOSED';

export interface LostItemRequest {
  title: string;
  description: string;
  category: string;
  locationLost: string;
  dateLost: string; // ISO date string "YYYY-MM-DD"
}

export interface LostItemResponse {
  id: number;
  title: string;
  description: string;
  category: string;
  locationLost: string;
  dateLost: string;
  status: LostItemStatus;
  createdAt: string;
  updatedAt: string;
  userId: number;
  userEmail: string;
  images: ImageResponse[];
}

// ─── Found Items ─────────────────────────────────────────────────────────────

export type FoundItemStatus = 'AVAILABLE' | 'CLAIMED' | 'RETURNED';

export interface FoundItemRequest {
  title: string;
  description: string;
  category: string;
  locationFound: string;
  dateFound: string; // ISO date string "YYYY-MM-DD"
}

export interface FoundItemResponse {
  id: number;
  title: string;
  description: string;
  category: string;
  locationFound: string;
  dateFound: string;
  status: FoundItemStatus;
  createdAt: string;
  updatedAt: string;
  userId: number;
  userEmail: string;
  images: ImageResponse[];
}

// ─── Claims ──────────────────────────────────────────────────────────────────

export type ClaimStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface ClaimRequestDto {
  lostItemId: number | null;
  foundItemId: number | null;
  description: string;
}

export interface ClaimResponseDto {
  id: number;
  claimantId: number;
  claimantEmail: string;
  lostItemId: number | null;
  foundItemId: number | null;
  description: string;
  status: ClaimStatus;
  createdAt: string;
}

// ─── Generic ─────────────────────────────────────────────────────────────────

export interface ApiError {
  message: string;
  status?: number;
}
