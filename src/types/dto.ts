import type { User, UserRole } from './domain';

/**
 * Verified endpoint: POST /api/auth/login
 * Note: Exact field names in Spring Boot LoginRequest/LoginResponse DTOs are
 * provisional until backend Java DTOs are inspected.
 */
export interface LoginRequestDTO {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface LoginResponseDTO {
  token?: string;
  accessToken?: string;
  expiresIn?: number;
  user: User;
}

/**
 * Verified endpoint: PATCH /api/coordinator/allocations/{id}/cancel
 * Payload aligned with CancelAllocationRequest DTO (provisional field names).
 */
export interface CancelAllocationRequestDTO {
  reason: string;
}

export interface ApiError {
  status: number;
  code: string;
  message: string;
  details?: Record<string, string>;
  timestamp?: string;
  isIntegrationUnavailable?: boolean;
}

export class IntegrationUnavailableError extends Error {
  public readonly endpoint: string;
  public readonly method: string;

  constructor(method: string, endpoint: string, reason?: string) {
    super(
      reason ||
        `Backend endpoint ${method} ${endpoint} has not been verified against Spring Boot DTOs yet.`
    );
    this.name = 'IntegrationUnavailableError';
    this.method = method;
    this.endpoint = endpoint;
  }
}

export interface AuthSession {
  user: User;
  role: UserRole;
  token: string | null;
  expiresAt?: string;
  isMockSession: boolean;
}
