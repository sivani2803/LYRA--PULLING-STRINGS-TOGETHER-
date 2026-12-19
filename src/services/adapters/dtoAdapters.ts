import type {
  Allocation,
  User,
  UserRole,
} from '@/types/domain';
import type {
  AuthSession,
  CancelAllocationRequestDTO,
  LoginResponseDTO,
} from '@/types/dto';

/**
 * DTO Adapters isolate the UI from Spring Boot entity/DTO shape changes.
 */

export function normalizeRole(rawRole: string): UserRole {
  const cleaned = rawRole.replace(/^ROLE_/, '').toUpperCase();
  if (
    cleaned === 'ADMIN' ||
    cleaned === 'PARTNER' ||
    cleaned === 'COORDINATOR' ||
    cleaned === 'VOLUNTEER'
  ) {
    return cleaned;
  }
  return 'VOLUNTEER';
}

export function adaptLoginResponseToSession(
  dto: LoginResponseDTO,
  isMockSession = false
): AuthSession {
  const token = dto.token ?? dto.accessToken ?? null;
  const user: User = {
    ...dto.user,
    role: normalizeRole(dto.user.role),
  };

  return {
    user,
    role: user.role,
    token,
    isMockSession,
  };
}

export function adaptCancelAllocationRequest(reason: string): CancelAllocationRequestDTO {
  return {
    reason: reason.trim(),
  };
}

export function adaptAllocationDto(raw: Allocation): Allocation {
  return {
    ...raw,
  };
}
