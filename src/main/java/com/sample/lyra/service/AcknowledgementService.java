package com.sample.lyra.service;

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Locale;
import java.util.Map;

import com.sample.lyra.dto.AckCodeResponse;
import com.sample.lyra.dto.AckVerificationResponse;
import com.sample.lyra.dto.DeliveryConfirmationRequest;
import com.sample.lyra.dto.DeliveryProofResponse;

import com.sample.lyra.entity.User;
import com.sample.lyra.entity.DispatchTask;
import com.sample.lyra.entity.Allocation;
import com.sample.lyra.entity.DeliveryProof;
import com.sample.lyra.entity.AidNeed;
import com.sample.lyra.entity.ResourceOffer;
import com.sample.lyra.entity.Notification;
import com.sample.lyra.entity.AuditEvent;

import com.sample.lyra.enums.Role;
import com.sample.lyra.enums.AccountStatus;
import com.sample.lyra.enums.DispatchStatus;
import com.sample.lyra.enums.AllocationStatus;
import com.sample.lyra.enums.ConfirmationMethod;
import com.sample.lyra.enums.NeedVerificationStatus;
import com.sample.lyra.enums.PartnerVerificationStatus;

import com.sample.lyra.repository.UserRepository;
import com.sample.lyra.repository.DispatchTaskRepository;
import com.sample.lyra.repository.AllocationRepository;
import com.sample.lyra.repository.DeliveryProofRepository;
import com.sample.lyra.repository.NotificationRepository;
import com.sample.lyra.repository.AuditEventRepository;

import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AcknowledgementService {

    private static final int MAX_ATTEMPTS = 5;

    private static final int VALIDITY_MINUTES = 15;

    private final SecureRandom secureRandom = new SecureRandom();

    private final DispatchLockService dispatchLockService;
    private final UserRepository userRepository;
    private final DispatchTaskRepository dispatchTaskRepository;
    private final AllocationRepository allocationRepository;
    private final DeliveryProofRepository deliveryProofRepository;
    private final NotificationRepository notificationRepository;
    private final AuditEventRepository auditEventRepository;
    private final PasswordEncoder passwordEncoder;

    public AcknowledgementService(
            DispatchLockService dispatchLockService,
            UserRepository userRepository,
            DispatchTaskRepository dispatchTaskRepository,
            AllocationRepository allocationRepository,
            DeliveryProofRepository deliveryProofRepository,
            NotificationRepository notificationRepository,
            AuditEventRepository auditEventRepository,
            PasswordEncoder passwordEncoder) {

        this.dispatchLockService = dispatchLockService;
        this.userRepository = userRepository;
        this.dispatchTaskRepository = dispatchTaskRepository;
        this.allocationRepository = allocationRepository;
        this.deliveryProofRepository = deliveryProofRepository;
        this.notificationRepository = notificationRepository;
        this.auditEventRepository = auditEventRepository;
        this.passwordEncoder = passwordEncoder;
    }

    // Generate acknowledgement code
    @PreAuthorize("hasRole('COORDINATOR')")
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public AckCodeResponse generateCode(
            Long dispatchId,
            String email) {

        User coordinator = getActiveUser(
                email, Role.COORDINATOR);

        DispatchLockService.LockedDispatch locked =
                dispatchLockService.lockDispatch(dispatchId);

        DispatchTask task = locked.task();

        validateDeliveredTask(locked);

        if (!isNormalDelivery(locked)) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Delivery requires coordinator review");
        }

        // Issue only once for a dispatch
        if (task.getAckCodeHash() != null
                || task.getAckCodeUsedAt() != null) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Code already issued. Use coordinator review if unavailable");
        }

        // Generate an eight-digit random code
        String code = String.format(
                Locale.ROOT,
                "%08d",
                secureRandom.nextInt(100_000_000));

        LocalDateTime expiresAt =
                LocalDateTime.now().plusMinutes(VALIDITY_MINUTES);

        // Store only the encoded code
        task.setAckCodeHash(passwordEncoder.encode(code));
        task.setAckCodeExpiresAt(expiresAt);
        task.setAckAttempts(0);
        task.setAckCodeUsedAt(null);

        dispatchTaskRepository.saveAndFlush(task);

        // Record generation without storing plaintext code
        saveAudit(
                coordinator,
                dispatchId,
                "ACK_CODE_GENERATED",
                Map.of(
                        "expiresAt", expiresAt.toString()
                ));

        return new AckCodeResponse(
                dispatchId,
                code,
                expiresAt);
    }

    // Volunteer verifies acknowledgement code
    @PreAuthorize("hasRole('VOLUNTEER')")
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public AckVerificationResponse verifyCode(
            Long dispatchId,
            DeliveryConfirmationRequest request,
            String email) {

        User volunteer = getActiveUser(
                email, Role.VOLUNTEER);

        DispatchLockService.LockedDispatch locked =
                dispatchLockService.lockDispatch(dispatchId);

        DispatchTask task = locked.task();

        Allocation allocation =
                locked.context().allocation();

        // Validate dispatch ownership
        if (!task.getVolunteer().getId()
                .equals(volunteer.getId())) {

            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Dispatch task not found");
        }

        validateDeliveredTask(locked);

        LocalDateTime now = LocalDateTime.now();

        if (!isNormalDelivery(locked)) {

            return markUnderReview(
                    task,
                    volunteer,
                    "Delivery requires independent review");
        }

        // Check code availability
        if (task.getAckCodeHash() == null
                || task.getAckCodeExpiresAt() == null) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Acknowledgement code has not been generated");
        }

        // Check code expiry
        if (!task.getAckCodeExpiresAt().isAfter(now)) {

            return markUnderReview(
                    task,
                    volunteer,
                    "Acknowledgement code has expired");
        }

        int attempts = task.getAckAttempts() == null
                ? 0 : task.getAckAttempts();

        if (attempts >= MAX_ATTEMPTS) {

            return markUnderReview(
                    task,
                    volunteer,
                    "Maximum verification attempts exceeded");
        }

        // Verify submitted code
        boolean valid = passwordEncoder.matches(
                request.code(),
                task.getAckCodeHash());

        if (!valid) {

            attempts++;

            task.setAckAttempts(attempts);

            dispatchTaskRepository.save(task);

            saveAudit(
                    volunteer,
                    dispatchId,
                    "ACK_VERIFICATION_FAILED",
                    Map.of("failedAttempts", attempts));

            if (attempts >= MAX_ATTEMPTS) {

                return markUnderReview(
                        task,
                        volunteer,
                        "Maximum verification attempts exceeded");
            }

            return new AckVerificationResponse(
                    false,
                    task.getStatus(),
                    MAX_ATTEMPTS - attempts,
                    "Incorrect acknowledgement code",
                    null
            );
        }

        // The normal code path confirms the full allocation
        if (allocation.getReturnedQty() != null
                && allocation.getReturnedQty().signum() != 0) {

            return markUnderReview(
                    task,
                    volunteer,
                    "Partial or reconciled delivery requires review");
        }

        // Create delivery proof
        DeliveryProof proof = new DeliveryProof();

        proof.setDispatchTask(task);
        proof.setConfirmedQty(allocation.getAllocatedQty());

        proof.setConfirmationMethod(
                ConfirmationMethod.ACKNOWLEDGEMENT_CODE);

        proof.setConfirmedBy(volunteer);

        proof.setRemarks(
                "Full allocation acknowledged using one-time code");

        DeliveryProof savedProof =
                deliveryProofRepository.saveAndFlush(proof);

        // Complete allocation
        allocation.setStatus(AllocationStatus.COMPLETED);

        allocationRepository.save(allocation);

        // Confirm dispatch
        task.setStatus(DispatchStatus.CONFIRMED);

        task.setAckCodeUsedAt(now);
        task.setAckCodeHash(null);

        dispatchTaskRepository.saveAndFlush(task);

        // Record audit event
        saveAudit(
                volunteer,
                dispatchId,
                "DELIVERY_CONFIRMED",
                Map.of(
                        "proofId", savedProof.getId(),
                        "allocationId", allocation.getId(),
                        "confirmedQty", savedProof.getConfirmedQty()
                ));

        // Notify coordinator
        sendNotification(
                task.getAssignedBy(),
                "DELIVERY_CONFIRMED",
                "Delivery for dispatch #" + dispatchId
                        + " has been confirmed.");

        // Notify original need creator
        sendNotification(
                allocation.getNeed().getCreatedBy(),
                "DELIVERY_CONFIRMED",
                "A delivery for aid need #"
                        + allocation.getNeed().getId()
                        + " has been confirmed.");

        return new AckVerificationResponse(
                true,
                DispatchStatus.CONFIRMED,
                0,
                "Delivery confirmed successfully",
                mapProof(savedProof)
        );
    }

    // Validate dispatch is awaiting verification
    private void validateDeliveredTask(
            DispatchLockService.LockedDispatch locked) {

        DispatchTask task = locked.task();

        if (task.getAckCodeUsedAt() != null
                || deliveryProofRepository.existsByDispatchTask_Id(
                        task.getId())) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Delivery has already been confirmed");
        }

        if (task.getStatus() != DispatchStatus.DELIVERED
                || task.getDeliveredAt() == null
                || locked.context().allocation().getStatus()
                        != AllocationStatus.DISPATCHED) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Dispatch is not eligible for verification");
        }
    }

    // Check whether delivery qualifies for normal confirmation
    private boolean isNormalDelivery(
            DispatchLockService.LockedDispatch locked) {

        DispatchTask task = locked.task();
        AidNeed need = locked.context().need();
        ResourceOffer offer = locked.context().offer();

        LocalDateTime deliveredAt = task.getDeliveredAt();

        return deliveredAt != null

                && deliveredAt.isBefore(task.getDeliverBy())

                && deliveredAt.isBefore(
                        offer.getAvailableUntil())

                && need.getValidUntil() != null

                && deliveredAt.isBefore(need.getValidUntil())

                && need.getVerificationStatus()
                        == NeedVerificationStatus.VERIFIED

                && locked.context().partner()
                        .getVerificationStatus()
                        == PartnerVerificationStatus.VERIFIED

                && (!offer.getCategory().isPerishable()
                    || offer.getExpiresAt() != null)

                && (offer.getExpiresAt() == null
                    || deliveredAt.isBefore(
                            offer.getExpiresAt()));
    }

    // Send exceptional cases to independent review
    private AckVerificationResponse markUnderReview(
            DispatchTask task,
            User actor,
            String reason) {

        task.setStatus(DispatchStatus.UNDER_REVIEW);
        task.setAckCodeHash(null);

        dispatchTaskRepository.saveAndFlush(task);

        saveAudit(
                actor,
                task.getId(),
                "DELIVERY_REVIEW_REQUIRED",
                Map.of("reason", reason));

        sendNotification(
                task.getAssignedBy(),
                "DELIVERY_REVIEW_REQUIRED",
                "Dispatch #" + task.getId()
                        + " requires coordinator review.");

        return new AckVerificationResponse(
                false,
                DispatchStatus.UNDER_REVIEW,
                0,
                reason,
                null
        );
    }

    // Validate authenticated account
    private User getActiveUser(String email, Role role) {

        User user = userRepository
                .findByEmailIgnoreCase(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED,
                        "User not found"));

        if (user.getRole() != role
                || user.getAccountStatus()
                        != AccountStatus.ACTIVE) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Invalid user account");
        }

        return user;
    }

    // Save notification
    private void sendNotification(
            User user,
            String type,
            String message) {

        Notification notification = new Notification();

        notification.setUser(user);
        notification.setNotificationType(type);
        notification.setMessage(message);

        notificationRepository.save(notification);
    }

    // Save audit event
    private void saveAudit(
            User actor,
            Long dispatchId,
            String action,
            Map<String, Object> details) {

        AuditEvent audit = new AuditEvent();

        audit.setActor(actor);
        audit.setEntityType("DISPATCH_TASK");
        audit.setEntityId(dispatchId);
        audit.setAction(action);
        audit.setDetails(details);

        auditEventRepository.save(audit);
    }

    // Convert delivery proof into DTO
    public static DeliveryProofResponse mapProof(
            DeliveryProof proof) {

        return new DeliveryProofResponse(
                proof.getId(),
                proof.getDispatchTask().getId(),
                proof.getDispatchTask()
                        .getAllocation().getId(),
                proof.getConfirmedQty(),
                proof.getConfirmationMethod(),
                proof.getConfirmedBy().getId(),
                proof.getConfirmedAt()
        );
    }
}