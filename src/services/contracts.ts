import type {
  AccountStatus,
  AidNeed,
  Allocation,
  AuditEvent,
  DeliveryProof,
  DispatchStatus,
  DispatchTask,
  DuplicateReview,
  DuplicateReviewStatus,
  NeedReport,
  NeedReportStatus,
  NotificationItem,
  PartnerOrganization,
  ProofVerificationStatus,
  ResourceCategory,
  ResourceMatchCandidate,
  ResourceOffer,
  ServiceArea,
  UrgencyLevel,
  User,
  UserRole,
  VerificationStatus,
} from '@/types/domain';
import type { AuthSession, LoginRequestDTO } from '@/types/dto';

export interface CreateNeedReportInput {
  categoryId: string;
  title: string;
  description: string;
  requestedQuantity: number;
  unit: string;
  urgency: UrgencyLevel;
  serviceAreaId: string;
  locationDescription: string;
  latitude?: number;
  longitude?: number;
  reporterName: string;
  reporterPhone: string;
  reporterEmail?: string;
  householdCount?: number;
}

export interface CreateResourceOfferInput {
  categoryId: string;
  resourceName: string;
  description: string;
  totalQuantity: number;
  unit: string;
  serviceAreaId: string;
  locationName: string;
  availableFrom: string;
  expiryDate?: string;
  contactName: string;
  contactPhone: string;
  handlingInstructions?: string;
}

export interface CreateAllocationInput {
  aidNeedId: string;
  resourceOfferId: string;
  allocatedQuantity: number;
  notes?: string;
}

export interface CreateDispatchInput {
  allocationId: string;
  volunteerId: string;
  pickupLocation: string;
  deliveryLocation: string;
  coordinatorInstructions: string;
}

export interface SubmitDeliveryProofInput {
  dispatchTaskId: string;
  deliveredQuantity: number;
  deliveryNotes: string;
  photoUrl?: string;
  photoFileName?: string;
  recipientAcknowledgement: boolean;
  recipientAcknowledgementName?: string;
  recordedLatitude?: number;
  recordedLongitude?: number;
}

export interface AIChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  isMockResponse?: boolean;
}

export interface PublicReportStatusSummary {
  referenceCode: string;
  categoryName: string;
  serviceAreaName: string;
  status: NeedReportStatus;
  submittedAt: string;
  updatedAt: string;
  /** Public view intentionally excludes reporter PII */
  guidanceMessage: string;
  canAcknowledgeDelivery: boolean;
}

export interface IAuthService {
  login(payload: LoginRequestDTO, signal?: AbortSignal): Promise<AuthSession>;
  logout(): Promise<void>;
}

export interface IUserService {
  list(signal?: AbortSignal): Promise<User[]>;
  updateStatus(userId: string, status: AccountStatus, actor: User): Promise<User>;
}

export interface IOrganizationService {
  list(signal?: AbortSignal): Promise<PartnerOrganization[]>;
  updateVerification(
    orgId: string,
    status: VerificationStatus,
    actor: User
  ): Promise<PartnerOrganization>;
}

export interface ICategoryService {
  list(signal?: AbortSignal): Promise<ResourceCategory[]>;
  create(
    input: Omit<ResourceCategory, 'id'>,
    actor: User
  ): Promise<ResourceCategory>;
  update(
    id: string,
    input: Partial<ResourceCategory>,
    actor: User
  ): Promise<ResourceCategory>;
}

export interface IServiceAreaService {
  list(signal?: AbortSignal): Promise<ServiceArea[]>;
}

export interface INeedReportService {
  submitPublic(input: CreateNeedReportInput): Promise<NeedReport>;
  trackPublic(
    referenceCode: string,
    phoneLast4: string
  ): Promise<PublicReportStatusSummary>;
  acknowledgePublicDelivery(
    referenceCode: string,
    phoneLast4: string,
    note: string
  ): Promise<{ acknowledgedAt: string; message: string }>;
  listAll(signal?: AbortSignal): Promise<NeedReport[]>;
  review(
    reportId: string,
    decision: 'VERIFY' | 'REJECT' | 'FLAG_DUPLICATE',
    notes: string,
    actor: User
  ): Promise<NeedReport>;
}

export interface IAidNeedService {
  list(signal?: AbortSignal): Promise<AidNeed[]>;
  getById(id: string, signal?: AbortSignal): Promise<AidNeed>;
}

export interface IResourceOfferService {
  list(signal?: AbortSignal): Promise<ResourceOffer[]>;
  listByOrganization(orgId: string, signal?: AbortSignal): Promise<ResourceOffer[]>;
  getById(id: string, signal?: AbortSignal): Promise<ResourceOffer>;
  create(input: CreateResourceOfferInput, actor: User): Promise<ResourceOffer>;
  update(
    id: string,
    input: Partial<CreateResourceOfferInput>,
    actor: User
  ): Promise<ResourceOffer>;
}

export interface IAllocationService {
  list(signal?: AbortSignal): Promise<Allocation[]>;
  getById(id: string, signal?: AbortSignal): Promise<Allocation>;
  getMatchCandidates(aidNeedId: string): Promise<ResourceMatchCandidate[]>;
  create(input: CreateAllocationInput, actor: User): Promise<Allocation>;
  cancel(id: string, reason: string, actor: User): Promise<Allocation>;
}

export interface IDispatchService {
  list(signal?: AbortSignal): Promise<DispatchTask[]>;
  listByVolunteer(volunteerId: string, signal?: AbortSignal): Promise<DispatchTask[]>;
  getById(id: string, signal?: AbortSignal): Promise<DispatchTask>;
  create(input: CreateDispatchInput, actor: User): Promise<DispatchTask>;
  updateStatus(
    id: string,
    nextStatus: DispatchStatus,
    actor: User,
    failureReason?: string
  ): Promise<DispatchTask>;
}

export interface IDeliveryProofService {
  list(signal?: AbortSignal): Promise<DeliveryProof[]>;
  getByTaskId(taskId: string): Promise<DeliveryProof | null>;
  submit(input: SubmitDeliveryProofInput, actor: User): Promise<DeliveryProof>;
  verify(
    proofId: string,
    decision: Extract<ProofVerificationStatus, 'VERIFIED' | 'REJECTED'>,
    notes: string,
    actor: User
  ): Promise<DeliveryProof>;
}

export interface IDuplicateReviewService {
  list(signal?: AbortSignal): Promise<DuplicateReview[]>;
  resolve(
    reviewId: string,
    status: Exclude<DuplicateReviewStatus, 'PENDING'>,
    notes: string,
    actor: User
  ): Promise<DuplicateReview>;
}

export interface INotificationService {
  listForRole(role: UserRole, userId?: string): Promise<NotificationItem[]>;
  markRead(id: string): Promise<void>;
  markAllRead(role: UserRole, userId?: string): Promise<void>;
}

export interface IAuditService {
  list(signal?: AbortSignal): Promise<AuditEvent[]>;
}

export interface IAIAssistantService {
  sendMessage(
    prompt: string,
    role: UserRole,
    history: AIChatMessage[],
    signal?: AbortSignal
  ): Promise<AIChatMessage>;
}
