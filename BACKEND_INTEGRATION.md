# LYRA Backend Integration Guide

This document tracks the REST API integration boundary between `lyra-frontend` (React + Vite + TypeScript) and the existing Spring Boot 3.5.16 backend (`com.sample.lyra`, server `http://localhost:8085`, database `lyra_db`).

> **Important:** No backend Java source files were present inside this frontend-only workspace. Therefore, only the two explicitly verified endpoints (`POST /api/auth/login` and `PATCH /api/coordinator/allocations/{id}/cancel`) execute live HTTP calls when `VITE_USE_MOCK_API=false`. All unverified endpoints throw `IntegrationUnavailableError` instead of fabricating contracts or silently falling back to mock data.

## Environment & CORS Configuration

Frontend `.env`:

```env
VITE_API_BASE_URL=http://localhost:8085
VITE_USE_MOCK_API=false
VITE_APP_NAME=LYRA
```

Spring Boot CORS configuration required on `http://localhost:8085`:

- **Allowed Origin:** `http://localhost:5173`
- **Allowed Methods:** `GET`, `POST`, `PUT`, `PATCH`, `DELETE`, `OPTIONS`
- **Allowed Headers:** `Authorization`, `Content-Type`, `Accept`
- **Allow Credentials:** `true` (if using `HttpOnly` cookie sessions or credentialed CORS)

## Endpoint & DTO Contract Matrix

| Frontend Feature | Service Method | HTTP Method | Verified Backend Endpoint | Expected Request DTO | Expected Response DTO | Required Role | Integration Status | Unresolved Contract Details |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| User Login | `auth.login` | `POST` | `/api/auth/login` | `LoginRequestDTO` (`email`, `password`) | `LoginResponseDTO` (`token`/`accessToken`, `user`) | Public | **Path Verified** | Confirm exact Java DTO field names (`email` vs `username`, `token` vs `accessToken`) and whether JWT is cookie- or header-based. |
| User Logout | `auth.logout` | `POST` | — | None | `204` / `200` | Authenticated | Unverified | Confirm if stateless JWT logout endpoint exists or client token discard suffices. |
| Admin User List | `users.list` | `GET` | — | Query filters (optional) | `User[]` / `Page<UserDTO>` | `ADMIN` | Unverified | Inspect `AdminUserController` path, pagination wrapper, and `AccountStatus` enum values. |
| Admin Update User Status | `users.updateStatus` | `PATCH` | — | `UpdateUserStatusRequest` | `UserDTO` | `ADMIN` | Unverified | Confirm path and enum values (`ACTIVE`, `SUSPENDED`, `DEACTIVATED`). |
| Partner Org Directory | `organizations.list` | `GET` | — | Query filters | `PartnerOrganizationDTO[]` | `ADMIN` | Unverified | Inspect `PartnerOrganization` entity & DTO fields. |
| Partner Verification | `organizations.updateVerification` | `PATCH` | — | `VerifyOrganizationRequest` | `PartnerOrganizationDTO` | `ADMIN` | Unverified | Confirm endpoint path & `VerificationStatus` enum names. |
| Resource Categories | `categories.list` / `create` / `update` | `GET`/`POST`/`PUT` | — | `ResourceCategoryRequest` | `ResourceCategoryDTO` | Public `GET` / `ADMIN` write | Unverified | Inspect `ResourceCategoryController` and category unit fields. |
| Service Areas | `serviceAreas.list` | `GET` | — | None | `ServiceAreaDTO[]` | Public / Authenticated | Unverified | Inspect `ServiceArea` coordinates & severity fields. |
| Public Need Report | `needReports.submitPublic` | `POST` | — | `CreateNeedReportRequest` | `NeedReportSummaryDTO` | Public | Unverified | Confirm public intake endpoint path, captcha/rate-limit headers, and reference code format. |
| Public Report Tracking | `needReports.trackPublic` | `GET` | — | `referenceCode` + verification token/digits | `PublicReportStatusSummary` | Public | Unverified | Confirm PII-safe verification mechanism so reports cannot be enumerated by reference code alone. |
| Public Delivery Ack | `needReports.acknowledgePublicDelivery` | `POST` | — | `DeliveryAcknowledgementRequest` | Acknowledgement confirmation | Public | Unverified | Confirm if public delivery acknowledgement endpoint is implemented in Spring Boot. |
| Coordinator Report Queue | `needReports.listAll` / `review` | `GET` / `PATCH` | — | `ReviewNeedReportRequest` | `NeedReportDTO` | `COORDINATOR` | Unverified | Confirm review actions (`VERIFY`, `REJECT`, `FLAG_DUPLICATE`) and auto-creation of `AidNeed`. |
| Aid Needs List & Detail | `aidNeeds.list` / `getById` | `GET` | — | Query filters | `AidNeedDTO[]` | `COORDINATOR` / `ADMIN` | Unverified | Inspect `AidNeedController` path and fulfillment quantity fields. |
| Partner Resource Offers | `resourceOffers.list` / `create` / `update` | `GET`/`POST`/`PUT` | — | `ResourceOfferRequest` | `ResourceOfferDTO` | `PARTNER` / `COORDINATOR` | Unverified | Confirm backend-enforced `reservedQuantity` protection and expiry date format (`ISO-8601`). |
| Match Candidates | `allocations.getMatchCandidates` | `GET` | — | `aidNeedId` | `ResourceMatchCandidateDTO[]` | `COORDINATOR` | Unverified | Confirm if matching scoring endpoint exists on backend or is client-sorted over available offers. |
| Create Allocation | `allocations.create` | `POST` | — | `CreateAllocationRequest` | `AllocationDTO` | `COORDINATOR` | Unverified | Confirm transactional lock behavior and HTTP `409 Conflict` error body. |
| Cancel Allocation | `allocations.cancel` | `PATCH` | `/api/coordinator/allocations/{id}/cancel` | `CancelAllocationRequest` (`reason`) | `AllocationDTO` | `COORDINATOR` | **Path Verified** | Inspect `CancelAllocationRequest.java` to verify exact field name (`reason` vs `cancellationReason`). |
| Dispatch Tasks | `dispatchTasks.list` / `create` / `updateStatus` | `GET`/`POST`/`PATCH` | — | `CreateDispatchRequest` / `UpdateDispatchStatusRequest` | `DispatchTaskDTO` | `COORDINATOR` / `VOLUNTEER` | Unverified | Inspect allowed `DispatchStatus` state transitions per role. |
| Delivery Proofs | `deliveryProofs.submit` / `verify` | `POST` / `PATCH` | — | `multipart/form-data` or presigned URL DTO | `DeliveryProofDTO` | `VOLUNTEER` / `COORDINATOR` | Unverified | Confirm whether photo upload uses `multipart/form-data` or object storage URL. |
| Duplicate Reviews | `duplicateReviews.list` / `resolve` | `GET` / `PATCH` | — | `ResolveDuplicateReviewRequest` | `DuplicateReviewDTO` | `ADMIN` | Unverified | Inspect `DuplicateReviewController` and similarity score scale (`0..1` vs `0..100`). |
| Notifications | `notifications.listForRole` / `markRead` | `GET` / `PATCH` | — | None | `NotificationDTO[]` | Authenticated | Unverified | Confirm polling interval or SSE/WebSocket availability (currently polling-ready only). |
| Audit Events | `audit.list` | `GET` | — | Query filters | `AuditEventDTO[]` | `ADMIN` | Unverified | Inspect `AuditEventController` pagination & filter params. |
| AI Assistant | `aiAssistant.sendMessage` | `POST` | — | `AIAssistantPromptDTO` | `AIAssistantReplyDTO` | Authenticated | Unverified | Confirm backend LLM gateway endpoint; never place AI provider keys in frontend. |
