import { API_ENDPOINTS } from './endpoints';
import { httpClient } from './httpClient';
import {
  adaptAllocationDto,
  adaptCancelAllocationRequest,
  adaptLoginResponseToSession,
} from '@/services/adapters/dtoAdapters';
import type {
  IAIAssistantService,
  IAidNeedService,
  IAllocationService,
  IAuditService,
  IAuthService,
  ICategoryService,
  IDeliveryProofService,
  IDispatchService,
  IDuplicateReviewService,
  INeedReportService,
  INotificationService,
  IOrganizationService,
  IResourceOfferService,
  IServiceAreaService,
  IUserService,
} from '@/services/contracts';
import type { Allocation, UserRole } from '@/types/domain';
import { IntegrationUnavailableError, type LoginRequestDTO, type LoginResponseDTO } from '@/types/dto';

/**
 * Live Spring Boot API Adapters.
 *
 * Verified endpoints execute real Axios requests against `VITE_API_BASE_URL`.
 * Unverified endpoints explicitly throw `IntegrationUnavailableError` instead of
 * inventing backend DTO contracts or silently falling back to mock data.
 */

function unavailable(method: string, path: string): never {
  throw new IntegrationUnavailableError(method, path);
}

export const liveAuthService: IAuthService = {
  async login(payload: LoginRequestDTO, signal?: AbortSignal) {
    const res = await httpClient.post<LoginResponseDTO>(
      API_ENDPOINTS.auth.login.path,
      {
        email: payload.email,
        password: payload.password,
      },
      { signal }
    );
    return adaptLoginResponseToSession(res.data, false);
  },
  async logout() {
    if (!API_ENDPOINTS.auth.logout.verified) {
      return;
    }
    await httpClient.post(API_ENDPOINTS.auth.logout.path);
  },
};

export const liveUserService: IUserService = {
  async list() {
    return unavailable('GET', API_ENDPOINTS.users.list.path);
  },
  async updateStatus() {
    return unavailable('PATCH', API_ENDPOINTS.users.updateStatus.path);
  },
};

export const liveOrganizationService: IOrganizationService = {
  async list() {
    return unavailable('GET', API_ENDPOINTS.organizations.list.path);
  },
  async updateVerification() {
    return unavailable('PATCH', API_ENDPOINTS.organizations.verify.path);
  },
};

export const liveCategoryService: ICategoryService = {
  async list() {
    return unavailable('GET', API_ENDPOINTS.categories.list.path);
  },
  async create() {
    return unavailable('POST', API_ENDPOINTS.categories.create.path);
  },
  async update() {
    return unavailable('PUT', API_ENDPOINTS.categories.update.path);
  },
};

export const liveServiceAreaService: IServiceAreaService = {
  async list() {
    return unavailable('GET', API_ENDPOINTS.serviceAreas.list.path);
  },
};

export const liveNeedReportService: INeedReportService = {
  async submitPublic() {
    return unavailable('POST', API_ENDPOINTS.needReports.submitPublic.path);
  },
  async trackPublic() {
    return unavailable('GET', API_ENDPOINTS.needReports.trackPublic.path);
  },
  async acknowledgePublicDelivery() {
    return unavailable('POST', API_ENDPOINTS.needReports.acknowledgeDelivery.path);
  },
  async listAll() {
    return unavailable('GET', API_ENDPOINTS.needReports.listCoordinator.path);
  },
  async review() {
    return unavailable('PATCH', API_ENDPOINTS.needReports.review.path);
  },
};

export const liveAidNeedService: IAidNeedService = {
  async list() {
    return unavailable('GET', API_ENDPOINTS.aidNeeds.list.path);
  },
  async getById() {
    return unavailable('GET', API_ENDPOINTS.aidNeeds.getById.path);
  },
};

export const liveResourceOfferService: IResourceOfferService = {
  async list() {
    return unavailable('GET', API_ENDPOINTS.resourceOffers.list.path);
  },
  async listByOrganization() {
    return unavailable('GET', API_ENDPOINTS.resourceOffers.list.path);
  },
  async getById() {
    return unavailable('GET', API_ENDPOINTS.resourceOffers.list.path);
  },
  async create() {
    return unavailable('POST', API_ENDPOINTS.resourceOffers.create.path);
  },
  async update() {
    return unavailable('PUT', API_ENDPOINTS.resourceOffers.update.path);
  },
};

export const liveAllocationService: IAllocationService = {
  async list() {
    return unavailable('GET', API_ENDPOINTS.allocations.list.path);
  },
  async getById() {
    return unavailable('GET', API_ENDPOINTS.allocations.list.path);
  },
  async getMatchCandidates() {
    return unavailable('GET', API_ENDPOINTS.resourceOffers.list.path);
  },
  async create() {
    return unavailable('POST', API_ENDPOINTS.allocations.create.path);
  },
  async cancel(id: string, reason: string) {
    const endpoint = API_ENDPOINTS.allocations.cancel.path.replace('{id}', encodeURIComponent(id));
    const res = await httpClient.patch<Allocation>(
      endpoint,
      adaptCancelAllocationRequest(reason)
    );
    return adaptAllocationDto(res.data);
  },
};

export const liveDispatchService: IDispatchService = {
  async list() {
    return unavailable('GET', API_ENDPOINTS.dispatchTasks.list.path);
  },
  async listByVolunteer() {
    return unavailable('GET', API_ENDPOINTS.dispatchTasks.list.path);
  },
  async getById() {
    return unavailable('GET', API_ENDPOINTS.dispatchTasks.list.path);
  },
  async create() {
    return unavailable('POST', API_ENDPOINTS.dispatchTasks.create.path);
  },
  async updateStatus() {
    return unavailable('PATCH', API_ENDPOINTS.dispatchTasks.updateStatus.path);
  },
};

export const liveDeliveryProofService: IDeliveryProofService = {
  async list() {
    return unavailable('GET', API_ENDPOINTS.deliveryProofs.list.path);
  },
  async getByTaskId() {
    return unavailable('GET', API_ENDPOINTS.deliveryProofs.list.path);
  },
  async submit() {
    return unavailable('POST', API_ENDPOINTS.deliveryProofs.submit.path);
  },
  async verify() {
    return unavailable('PATCH', API_ENDPOINTS.deliveryProofs.verify.path);
  },
};

export const liveDuplicateReviewService: IDuplicateReviewService = {
  async list() {
    return unavailable('GET', API_ENDPOINTS.duplicateReviews.list.path);
  },
  async resolve() {
    return unavailable('PATCH', API_ENDPOINTS.duplicateReviews.resolve.path);
  },
};

export const liveNotificationService: INotificationService = {
  async listForRole(_role: UserRole) {
    return unavailable('GET', API_ENDPOINTS.notifications.list.path);
  },
  async markRead() {
    return unavailable('PATCH', API_ENDPOINTS.notifications.markRead.path);
  },
  async markAllRead() {
    return unavailable('PATCH', API_ENDPOINTS.notifications.markRead.path);
  },
};

export const liveAuditService: IAuditService = {
  async list() {
    return unavailable('GET', API_ENDPOINTS.auditEvents.list.path);
  },
};

export const liveAIAssistantService: IAIAssistantService = {
  async sendMessage() {
    return unavailable('POST', API_ENDPOINTS.aiAssistant.chat.path);
  },
};
