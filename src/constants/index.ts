import type { UserRole } from '@/types/domain';

export const APP_CONFIG = {
  name: import.meta.env.VITE_APP_NAME || 'LYRA',
  tagline: 'Connecting Resources. Restoring Lives.',
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8085',
  useMockApi: import.meta.env.VITE_USE_MOCK_API !== 'false',
  requestTimeoutMs: 15000,
};

export const ROLE_LABELS: Record<UserRole, string> = {
  ADMIN: 'Administrator',
  PARTNER: 'Partner Organization',
  COORDINATOR: 'Field Coordinator',
  VOLUNTEER: 'Volunteer',
};

export const ROLE_HOME_ROUTES: Record<UserRole, string> = {
  ADMIN: '/admin/dashboard',
  PARTNER: '/partner/dashboard',
  COORDINATOR: '/coordinator/dashboard',
  VOLUNTEER: '/volunteer/dashboard',
};

export const PUBLIC_ROUTES = [
  '/',
  '/about',
  '/how-it-works',
  '/report-need',
  '/track-report',
  '/login',
  '/unauthorized',
];

export const INDIA_MAP_CENTER: [number, number] = [20.5937, 78.9629];
export const INDIA_MAP_DEFAULT_ZOOM = 5;
