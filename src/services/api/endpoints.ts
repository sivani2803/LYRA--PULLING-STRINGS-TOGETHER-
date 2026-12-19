/**
 * Centralized Spring Boot REST endpoint registry.
 *
 * Verified endpoints are marked `verified: true`.
 * Unverified endpoints are marked `verified: false` — live API calls to unverified
 * endpoints throw `IntegrationUnavailableError` rather than inventing contracts or
 * silently falling back to mock data.
 */

export interface EndpointSpec {
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  path: string;
  verified: boolean;
  notes?: string;
}

export const API_ENDPOINTS = {
  auth: {
    login: {
      method: 'POST',
      path: '/api/auth/login',
      verified: true,
      notes: 'Verified path; exact LoginRequest/LoginResponse DTO fields awaiting inspection.',
    } satisfies EndpointSpec,
    logout: {
      method: 'POST',
      path: '/api/auth/logout',
      verified: false,
    } satisfies EndpointSpec,
  },
  users: {
    list: { method: 'GET', path: '/api/admin/users', verified: false } satisfies EndpointSpec,
    updateStatus: {
      method: 'PATCH',
      path: '/api/admin/users/{id}/status',
      verified: false,
    } satisfies EndpointSpec,
  },
  organizations: {
    list: {
      method: 'GET',
      path: '/api/admin/organizations',
      verified: false,
    } satisfies EndpointSpec,
    verify: {
      method: 'PATCH',
      path: '/api/admin/organizations/{id}/verify',
      verified: false,
    } satisfies EndpointSpec,
  },
  categories: {
    list: {
      method: 'GET',
      path: '/api/resource-categories',
      verified: false,
    } satisfies EndpointSpec,
    create: {
      method: 'POST',
      path: '/api/admin/categories',
      verified: false,
    } satisfies EndpointSpec,
    update: {
      method: 'PUT',
      path: '/api/admin/categories/{id}',
      verified: false,
    } satisfies EndpointSpec,
  },
  serviceAreas: {
    list: {
      method: 'GET',
      path: '/api/service-areas',
      verified: false,
    } satisfies EndpointSpec,
  },
  needReports: {
    submitPublic: {
      method: 'POST',
      path: '/api/public/need-reports',
      verified: false,
    } satisfies EndpointSpec,
    trackPublic: {
      method: 'GET',
      path: '/api/public/need-reports/track',
      verified: false,
    } satisfies EndpointSpec,
    acknowledgeDelivery: {
      method: 'POST',
      path: '/api/public/delivery-acknowledgement',
      verified: false,
    } satisfies EndpointSpec,
    listCoordinator: {
      method: 'GET',
      path: '/api/coordinator/need-reports',
      verified: false,
    } satisfies EndpointSpec,
    review: {
      method: 'PATCH',
      path: '/api/coordinator/need-reports/{id}/review',
      verified: false,
    } satisfies EndpointSpec,
  },
  aidNeeds: {
    list: { method: 'GET', path: '/api/coordinator/aid-needs', verified: false } satisfies EndpointSpec,
    getById: {
      method: 'GET',
      path: '/api/coordinator/aid-needs/{id}',
      verified: false,
    } satisfies EndpointSpec,
  },
  resourceOffers: {
    list: { method: 'GET', path: '/api/resource-offers', verified: false } satisfies EndpointSpec,
    create: { method: 'POST', path: '/api/partner/resource-offers', verified: false } satisfies EndpointSpec,
    update: { method: 'PUT', path: '/api/partner/resource-offers/{id}', verified: false } satisfies EndpointSpec,
  },
  allocations: {
    list: { method: 'GET', path: '/api/allocations', verified: false } satisfies EndpointSpec,
    create: {
      method: 'POST',
      path: '/api/coordinator/allocations',
      verified: false,
    } satisfies EndpointSpec,
    cancel: {
      method: 'PATCH',
      path: '/api/coordinator/allocations/{id}/cancel',
      verified: true,
      notes: 'Verified path; uses CancelAllocationRequest DTO.',
    } satisfies EndpointSpec,
  },
  dispatchTasks: {
    list: { method: 'GET', path: '/api/dispatch-tasks', verified: false } satisfies EndpointSpec,
    create: {
      method: 'POST',
      path: '/api/coordinator/dispatch-tasks',
      verified: false,
    } satisfies EndpointSpec,
    updateStatus: {
      method: 'PATCH',
      path: '/api/volunteer/dispatch-tasks/{id}/status',
      verified: false,
    } satisfies EndpointSpec,
  },
  deliveryProofs: {
    list: { method: 'GET', path: '/api/delivery-proofs', verified: false } satisfies EndpointSpec,
    submit: {
      method: 'POST',
      path: '/api/volunteer/delivery-proofs',
      verified: false,
    } satisfies EndpointSpec,
    verify: {
      method: 'PATCH',
      path: '/api/coordinator/delivery-proofs/{id}/verify',
      verified: false,
    } satisfies EndpointSpec,
  },
  duplicateReviews: {
    list: {
      method: 'GET',
      path: '/api/admin/duplicate-reviews',
      verified: false,
    } satisfies EndpointSpec,
    resolve: {
      method: 'PATCH',
      path: '/api/admin/duplicate-reviews/{id}',
      verified: false,
    } satisfies EndpointSpec,
  },
  notifications: {
    list: { method: 'GET', path: '/api/notifications', verified: false } satisfies EndpointSpec,
    markRead: {
      method: 'PATCH',
      path: '/api/notifications/{id}/read',
      verified: false,
    } satisfies EndpointSpec,
  },
  auditEvents: {
    list: { method: 'GET', path: '/api/admin/audit-events', verified: false } satisfies EndpointSpec,
  },
  aiAssistant: {
    chat: { method: 'POST', path: '/api/ai-assistant/chat', verified: false } satisfies EndpointSpec,
  },
} as const;
