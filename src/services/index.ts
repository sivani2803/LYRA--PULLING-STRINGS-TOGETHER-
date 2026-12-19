import { APP_CONFIG } from '@/constants';
import {
  liveAIAssistantService,
  liveAidNeedService,
  liveAllocationService,
  liveAuditService,
  liveAuthService,
  liveCategoryService,
  liveDeliveryProofService,
  liveDispatchService,
  liveDuplicateReviewService,
  liveNeedReportService,
  liveNotificationService,
  liveOrganizationService,
  liveResourceOfferService,
  liveServiceAreaService,
  liveUserService,
} from './api/liveServices';
import {
  mockAIAssistantService,
  mockAidNeedService,
  mockAllocationService,
  mockAuditService,
  mockAuthService,
  mockCategoryService,
  mockDeliveryProofService,
  mockDispatchService,
  mockDuplicateReviewService,
  mockNeedReportService,
  mockNotificationService,
  mockOrganizationService,
  mockResourceOfferService,
  mockServiceAreaService,
  mockUserService,
} from './mocks/mockServices';

/**
 * Runtime service selector controlled by VITE_USE_MOCK_API.
 * UI components must import from `@/services` rather than directly from `mocks/`.
 */
export function getServices(useMock = APP_CONFIG.useMockApi) {
  if (useMock) {
    return {
      isMockMode: true,
      auth: mockAuthService,
      users: mockUserService,
      organizations: mockOrganizationService,
      categories: mockCategoryService,
      serviceAreas: mockServiceAreaService,
      needReports: mockNeedReportService,
      aidNeeds: mockAidNeedService,
      resourceOffers: mockResourceOfferService,
      allocations: mockAllocationService,
      dispatchTasks: mockDispatchService,
      deliveryProofs: mockDeliveryProofService,
      duplicateReviews: mockDuplicateReviewService,
      notifications: mockNotificationService,
      audit: mockAuditService,
      aiAssistant: mockAIAssistantService,
    };
  }

  return {
    isMockMode: false,
    auth: liveAuthService,
    users: liveUserService,
    organizations: liveOrganizationService,
    categories: liveCategoryService,
    serviceAreas: liveServiceAreaService,
    needReports: liveNeedReportService,
    aidNeeds: liveAidNeedService,
    resourceOffers: liveResourceOfferService,
    allocations: liveAllocationService,
    dispatchTasks: liveDispatchService,
    deliveryProofs: liveDeliveryProofService,
    duplicateReviews: liveDuplicateReviewService,
    notifications: liveNotificationService,
    audit: liveAuditService,
    aiAssistant: liveAIAssistantService,
  };
}

export const services = getServices();
