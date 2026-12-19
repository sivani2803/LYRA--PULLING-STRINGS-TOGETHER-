package com.sample.lyra.service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Map;

import com.sample.lyra.dto.DeliveryReviewRequest;
import com.sample.lyra.dto.DeliveryReviewResponse;
import com.sample.lyra.dto.DeliveryProofResponse;

import com.sample.lyra.entity.User;
import com.sample.lyra.entity.DispatchTask;
import com.sample.lyra.entity.Allocation;
import com.sample.lyra.entity.ResourceOffer;
import com.sample.lyra.entity.DeliveryProof;
import com.sample.lyra.entity.AuditEvent;
import com.sample.lyra.entity.Notification;

import com.sample.lyra.enums.Role;
import com.sample.lyra.enums.AccountStatus;
import com.sample.lyra.enums.DispatchStatus;
import com.sample.lyra.enums.AllocationStatus;
import com.sample.lyra.enums.ResourceOfferStatus;
import com.sample.lyra.enums.ConfirmationMethod;

import com.sample.lyra.repository.UserRepository;
import com.sample.lyra.repository.DispatchTaskRepository;
import com.sample.lyra.repository.AllocationRepository;
import com.sample.lyra.repository.ResourceOfferRepository;
import com.sample.lyra.repository.DeliveryProofRepository;
import com.sample.lyra.repository.AuditEventRepository;
import com.sample.lyra.repository.NotificationRepository;

import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@PreAuthorize("hasRole('COORDINATOR')")
public class DeliveryReviewService {

    private final DispatchLockService dispatchLockService;
    private final UserRepository userRepository;
    private final DispatchTaskRepository dispatchTaskRepository;
    private final AllocationRepository allocationRepository;
    private final ResourceOfferRepository resourceOfferRepository;
    private final DeliveryProofRepository deliveryProofRepository;
    private final AuditEventRepository auditEventRepository;
    private final NotificationRepository notificationRepository;
    private final NeedQuantityService needQuantityService;

    public DeliveryReviewService(
            DispatchLockService dispatchLockService,
            UserRepository userRepository,
            DispatchTaskRepository dispatchTaskRepository,
            AllocationRepository allocationRepository,
            ResourceOfferRepository resourceOfferRepository,
            DeliveryProofRepository deliveryProofRepository,
            AuditEventRepository auditEventRepository,
            NotificationRepository notificationRepository,
            NeedQuantityService needQuantityService) {

        this.dispatchLockService = dispatchLockService;
        this.userRepository = userRepository;
        this.dispatchTaskRepository = dispatchTaskRepository;
        this.allocationRepository = allocationRepository;
        this.resourceOfferRepository = resourceOfferRepository;
        this.deliveryProofRepository = deliveryProofRepository;
        this.auditEventRepository = auditEventRepository;
        this.notificationRepository = notificationRepository;
        this.needQuantityService = needQuantityService;
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public DeliveryReviewResponse reviewDelivery(
            Long dispatchId,
            DeliveryReviewRequest request,
            String email) {

        // Validate coordinator
        User coordinator = userRepository
                .findByEmailIgnoreCase(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED,
                        "User not found"));

        if (coordinator.getRole() != Role.COORDINATOR
                || coordinator.getAccountStatus()
                        != AccountStatus.ACTIVE) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Active coordinator required");
        }

        if (!Boolean.TRUE.equals(request.evidenceVerified())) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Independent evidence verification required");
        }

        // Lock dispatch and related records
        DispatchLockService.LockedDispatch locked =
                dispatchLockService.lockDispatch(dispatchId);

        DispatchTask task = locked.task();

        Allocation allocation =
                locked.context().allocation();

        ResourceOffer offer =
                locked.context().offer();

        DispatchStatus previousStatus = task.getStatus();

        // Validate current status
        if (previousStatus != DispatchStatus.UNDER_REVIEW
                && previousStatus != DispatchStatus.DELIVERED
                && previousStatus != DispatchStatus.PICKED_UP) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Dispatch is not eligible for delivery review");
        }

        if (allocation.getStatus() != AllocationStatus.DISPATCHED
                || task.getPickedUpAt() == null) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Allocation has not been dispatched");
        }

        // Prevent duplicate confirmation
        if (deliveryProofRepository
                .existsByDispatchTask_Id(dispatchId)) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Delivery proof already exists");
        }

        if (allocation.getReturnedQty() != null
                && allocation.getReturnedQty().signum() != 0) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Allocation has previous stock returns");
        }

        BigDecimal confirmedQty = request.confirmedQty();
        BigDecimal returnedQty = request.returnedQty();
        BigDecimal notRestockedQty = request.notRestockedQty();

        // Validate quantity reconciliation
        BigDecimal accountedQty = confirmedQty
                .add(returnedQty)
                .add(notRestockedQty);

        if (accountedQty.compareTo(
                allocation.getAllocatedQty()) != 0) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Confirmed, returned and non-restocked "
                    + "quantities must equal allocated quantity");
        }

        LocalDateTime now = LocalDateTime.now();

        // Verify actual delivery time
        if (confirmedQty.signum() > 0) {

            LocalDateTime actualDeliveredAt =
                    request.actualDeliveredAt();

            if (actualDeliveredAt == null
                    || actualDeliveredAt.isAfter(now)
                    || actualDeliveredAt.isBefore(
                            task.getPickedUpAt())) {

                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Invalid actual delivery time");
            }

            if (offer.getCategory().isPerishable()
                    && offer.getExpiresAt() == null) {

                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "Missing resource expiry date");
            }

            if (offer.getExpiresAt() != null
                    && !actualDeliveredAt.isBefore(
                            offer.getExpiresAt())) {

                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "Expired resources cannot be counted "
                        + "as fulfilled aid");
            }

        } else if (request.actualDeliveredAt() != null) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Failed delivery must have no confirmed delivery time");
        }

        // Restore verified usable stock
        if (returnedQty.signum() > 0) {

            if (!canRestoreStock(offer, now)) {

                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "This offer cannot accept returned inventory");
            }

            BigDecimal updatedQty = offer.getAvailableQty()
                    .add(returnedQty);

            if (updatedQty.compareTo(offer.getTotalQty()) > 0) {

                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "Returned stock exceeds original quantity");
            }

            offer.setAvailableQty(updatedQty);
            offer.setStatus(ResourceOfferStatus.OPEN);

            resourceOfferRepository.save(offer);
        }

        allocation.setReturnedQty(returnedQty);

        DeliveryProofResponse proofResponse = null;

        // Preserve original reported delivery time for audit
        String previousDeliveredAt = task.getDeliveredAt() == null
                ? "" : task.getDeliveredAt().toString();

        // Successful or partial delivery
        if (confirmedQty.signum() > 0) {

            DeliveryProof proof = new DeliveryProof();

            proof.setDispatchTask(task);
            proof.setConfirmedQty(confirmedQty);

            proof.setConfirmationMethod(
                    ConfirmationMethod.COORDINATOR_REVIEW);

            proof.setConfirmedBy(coordinator);
            proof.setRemarks(request.remarks().trim());

            DeliveryProof savedProof =
                    deliveryProofRepository.saveAndFlush(proof);

            proofResponse =
                    AcknowledgementService.mapProof(savedProof);

            allocation.setStatus(
                    AllocationStatus.COMPLETED);

            task.setStatus(DispatchStatus.CONFIRMED);

            task.setDeliveredAt(
                    request.actualDeliveredAt());

        } else {

            // No resources were successfully delivered
            allocation.setStatus(AllocationStatus.FAILED);
            task.setStatus(DispatchStatus.FAILED);
            task.setDeliveredAt(null);
        }

        // Invalidate acknowledgement code
        task.setAckCodeHash(null);
        task.setAckCodeExpiresAt(null);

        allocationRepository.save(allocation);

        dispatchTaskRepository.saveAndFlush(task);

        // Calculate remaining unreserved aid requirement
        NeedQuantityService.QuantitySummary quantities =
                needQuantityService.calculate(
                        locked.context().need());

        // Record review details
        AuditEvent audit = new AuditEvent();

        audit.setActor(coordinator);
        audit.setEntityType("DISPATCH_TASK");
        audit.setEntityId(task.getId());
        audit.setAction("DELIVERY_RECONCILED");

        audit.setDetails(Map.of(
                "allocationId", allocation.getId(),
                "previousStatus", previousStatus.name(),
                "newStatus", task.getStatus().name(),
                "confirmedQty", confirmedQty,
                "returnedQty", returnedQty,
                "notRestockedQty", notRestockedQty,
                "previousDeliveredAt", previousDeliveredAt,
                "remarks", request.remarks().trim()
        ));

        auditEventRepository.save(audit);

        // Notify volunteer
        sendNotification(
                task.getVolunteer(),
                "Delivery review completed for dispatch #"
                        + task.getId());

        // Notify need creator
        sendNotification(
                allocation.getNeed().getCreatedBy(),
                "Delivery review completed for aid need #"
                        + allocation.getNeed().getId());

        // Notify partner representatives
        for (User user : userRepository
                .findByPartnerOrganization_Id(
                        locked.context().partner().getId())) {

            if (user.getRole() == Role.PARTNER
                    && user.getAccountStatus()
                            == AccountStatus.ACTIVE) {

                sendNotification(
                        user,
                        "Delivery reconciliation completed "
                                + "for allocation #"
                                + allocation.getId());
            }
        }

        return new DeliveryReviewResponse(
                task.getId(),
                allocation.getId(),
                task.getStatus(),
                allocation.getStatus(),
                confirmedQty,
                returnedQty,
                notRestockedQty,
                quantities.remainingQty(),
                proofResponse
        );
    }

    // Check whether recovered stock is eligible for reuse
    private boolean canRestoreStock(
            ResourceOffer offer,
            LocalDateTime now) {

        return (offer.getStatus() == ResourceOfferStatus.OPEN
                || offer.getStatus() == ResourceOfferStatus.DEPLETED)

                && !offer.getAvailableFrom().isAfter(now)

                && offer.getAvailableUntil().isAfter(now)

                && (!offer.getCategory().isPerishable()
                    || offer.getExpiresAt() != null)

                && (offer.getExpiresAt() == null
                    || offer.getExpiresAt().isAfter(now));
    }

    // Save notification
    private void sendNotification(
            User user,
            String message) {

        Notification notification = new Notification();

        notification.setUser(user);

        notification.setNotificationType(
                "DELIVERY_REVIEW_COMPLETED");

        notification.setMessage(message);

        notificationRepository.save(notification);
    }
}