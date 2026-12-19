package com.sample.lyra.service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.Map;

import com.sample.lyra.dto.ReassignDispatchRequest;
import com.sample.lyra.dto.CancelDispatchRequest;
import com.sample.lyra.dto.DispatchResponse;

import com.sample.lyra.entity.User;
import com.sample.lyra.entity.DispatchTask;
import com.sample.lyra.entity.Allocation;
import com.sample.lyra.entity.AidNeed;
import com.sample.lyra.entity.ResourceOffer;
import com.sample.lyra.entity.AuditEvent;
import com.sample.lyra.entity.Notification;

import com.sample.lyra.enums.Role;
import com.sample.lyra.enums.AccountStatus;
import com.sample.lyra.enums.DispatchStatus;
import com.sample.lyra.enums.AllocationStatus;
import com.sample.lyra.enums.NeedVerificationStatus;
import com.sample.lyra.enums.ResourceOfferStatus;
import com.sample.lyra.enums.PartnerVerificationStatus;

import com.sample.lyra.repository.UserRepository;
import com.sample.lyra.repository.DispatchTaskRepository;
import com.sample.lyra.repository.AllocationRepository;
import com.sample.lyra.repository.ResourceOfferRepository;
import com.sample.lyra.repository.NotificationRepository;
import com.sample.lyra.repository.AuditEventRepository;

import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@PreAuthorize("hasRole('COORDINATOR')")
public class DispatchManagementService {

    private final DispatchLockService dispatchLockService;
    private final UserRepository userRepository;
    private final DispatchTaskRepository dispatchTaskRepository;
    private final AllocationRepository allocationRepository;
    private final ResourceOfferRepository resourceOfferRepository;
    private final NotificationRepository notificationRepository;
    private final AuditEventRepository auditEventRepository;

    public DispatchManagementService(
            DispatchLockService dispatchLockService,
            UserRepository userRepository,
            DispatchTaskRepository dispatchTaskRepository,
            AllocationRepository allocationRepository,
            ResourceOfferRepository resourceOfferRepository,
            NotificationRepository notificationRepository,
            AuditEventRepository auditEventRepository) {

        this.dispatchLockService = dispatchLockService;
        this.userRepository = userRepository;
        this.dispatchTaskRepository = dispatchTaskRepository;
        this.allocationRepository = allocationRepository;
        this.resourceOfferRepository = resourceOfferRepository;
        this.notificationRepository = notificationRepository;
        this.auditEventRepository = auditEventRepository;
    }

    // Reassign a dispatch task
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public DispatchResponse reassign(
            Long dispatchId,
            ReassignDispatchRequest request,
            String email) {

        User coordinator = getCoordinator(email);

        DispatchLockService.LockedDispatch locked =
                dispatchLockService.lockDispatch(dispatchId);

        DispatchTask task = locked.task();

        DispatchLockService.LockedAllocation context =
                locked.context();

        // Reassignment is allowed before acceptance
        // or after volunteer withdrawal
        if (task.getStatus() != DispatchStatus.DECLINED
                && task.getStatus() != DispatchStatus.ASSIGNED) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Dispatch is not eligible for reassignment");
        }

        validateReservedTask(task, context.allocation());

        User newVolunteer = userRepository
                .findByIdForUpdate(request.volunteerId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Volunteer not found"));

        if (newVolunteer.getRole() != Role.VOLUNTEER
                || newVolunteer.getAccountStatus()
                        != AccountStatus.ACTIVE) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Selected volunteer is not active");
        }

        LocalDateTime plannedAt = request.plannedAt()
                .truncatedTo(ChronoUnit.SECONDS);

        LocalDateTime deliverBy = request.deliverBy()
                .truncatedTo(ChronoUnit.SECONDS);

        validateSchedule(context, plannedAt, deliverBy);

        // Preserve old volunteer information for audit
        User oldVolunteer = task.getVolunteer();

        // Update existing dispatch
        task.setVolunteer(newVolunteer);
        task.setAssignedBy(coordinator);
        task.setPlannedAt(plannedAt);
        task.setDeliverBy(deliverBy);
        task.setStatus(DispatchStatus.ASSIGNED);

        // Reset lifecycle fields
        task.setAcceptedAt(null);
        task.setPickedUpAt(null);
        task.setDeliveredAt(null);

        // Reset acknowledgement information
        task.setAckCodeHash(null);
        task.setAckCodeExpiresAt(null);
        task.setAckCodeUsedAt(null);
        task.setAckAttempts(0);

        DispatchTask saved =
                dispatchTaskRepository.saveAndFlush(task);

        // Notify previous volunteer if changed
        if (!oldVolunteer.getId().equals(newVolunteer.getId())) {

            sendNotification(
                    oldVolunteer,
                    "DISPATCH_REASSIGNED",
                    "Dispatch task #" + dispatchId
                            + " has been reassigned.");
        }

        // Notify new volunteer
        sendNotification(
                newVolunteer,
                "DISPATCH_ASSIGNED",
                "Dispatch task #" + dispatchId
                        + " has been assigned to you.");

        saveAudit(
                coordinator,
                dispatchId,
                "DISPATCH_REASSIGNED",
                Map.of(
                        "oldVolunteerId", oldVolunteer.getId(),
                        "newVolunteerId", newVolunteer.getId(),
                        "reason", request.reason().trim(),
                        "plannedAt", plannedAt.toString(),
                        "deliverBy", deliverBy.toString()
                ));

        return DispatchService.mapResponse(saved);
    }

    // Cancel dispatch before pickup
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public DispatchResponse cancelDispatch(
            Long dispatchId,
            CancelDispatchRequest request,
            String email) {

        User coordinator = getCoordinator(email);

        DispatchLockService.LockedDispatch locked =
                dispatchLockService.lockDispatch(dispatchId);

        DispatchTask task = locked.task();

        DispatchLockService.LockedAllocation context =
                locked.context();

        Allocation allocation = context.allocation();
        ResourceOffer offer = context.offer();

        // Prevent duplicate cancellation
        if (task.getStatus() == DispatchStatus.CANCELLED
                && allocation.getStatus()
                        == AllocationStatus.CANCELLED) {

            return DispatchService.mapResponse(task);
        }

        if (!Boolean.TRUE.equals(request.stockStillWithPartner())) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Confirm stock is still with the partner");
        }

        if (task.getStatus() != DispatchStatus.ASSIGNED
                && task.getStatus() != DispatchStatus.ACCEPTED
                && task.getStatus() != DispatchStatus.DECLINED) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Dispatch cannot be cancelled after pickup");
        }

        validateReservedTask(task, allocation);

        if (allocation.getReturnedQty() != null
                && allocation.getReturnedQty().signum() != 0) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Allocation contains previous stock returns");
        }

        LocalDateTime now = LocalDateTime.now();

        BigDecimal returnedQty = BigDecimal.ZERO;

        boolean recoverableStatus =
                offer.getStatus() == ResourceOfferStatus.OPEN
                || offer.getStatus() == ResourceOfferStatus.DEPLETED;

        boolean expired =
                !offer.getAvailableUntil().isAfter(now)

                || (offer.getExpiresAt() != null
                    && !offer.getExpiresAt().isAfter(now));

        boolean validExpiry =
                !offer.getCategory().isPerishable()
                || offer.getExpiresAt() != null;

        // Recover eligible reserved stock
        if (recoverableStatus
                && !expired
                && validExpiry
                && !offer.getAvailableFrom().isAfter(now)) {

            returnedQty = allocation.getAllocatedQty();

            BigDecimal updatedQty =
                    offer.getAvailableQty().add(returnedQty);

            if (updatedQty.compareTo(offer.getTotalQty()) > 0) {

                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "Stock recovery exceeds original quantity");
            }

            offer.setAvailableQty(updatedQty);
            offer.setStatus(ResourceOfferStatus.OPEN);

        } else if (recoverableStatus && expired) {

            offer.setStatus(ResourceOfferStatus.EXPIRED);
        }

        resourceOfferRepository.save(offer);

        // Cancel allocation
        allocation.setReturnedQty(returnedQty);
        allocation.setStatus(AllocationStatus.CANCELLED);

        allocationRepository.save(allocation);

        // Cancel dispatch task
        task.setStatus(DispatchStatus.CANCELLED);

        task.setAckCodeHash(null);
        task.setAckCodeExpiresAt(null);

        DispatchTask saved =
                dispatchTaskRepository.saveAndFlush(task);

        // Notify assigned volunteer
        sendNotification(
                task.getVolunteer(),
                "DISPATCH_CANCELLED",
                "Dispatch task #" + dispatchId
                        + " has been cancelled.");

        // Notify the need creator
        sendNotification(
                context.need().getCreatedBy(),
                "ALLOCATION_CANCELLED",
                "An allocation for aid need #"
                        + context.need().getId()
                        + " has been cancelled.");

        // Notify partner representatives
        for (User user : userRepository
                .findByPartnerOrganization_Id(
                        context.partner().getId())) {

            if (user.getRole() == Role.PARTNER
                    && user.getAccountStatus()
                            == AccountStatus.ACTIVE) {

                sendNotification(
                        user,
                        "DISPATCH_CANCELLED",
                        "Dispatch task #" + dispatchId
                                + " has been cancelled.");
            }
        }

        // Record cancellation in audit log
        saveAudit(
                coordinator,
                dispatchId,
                "DISPATCH_CANCELLED",
                Map.of(
                        "allocationId", allocation.getId(),
                        "returnedQty", returnedQty,
                        "reason", request.reason().trim()
                ));

        return DispatchService.mapResponse(saved);
    }

    // Validate coordinator
    private User getCoordinator(String email) {

        User user = userRepository
                .findByEmailIgnoreCase(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED,
                        "User not found"));

        if (user.getRole() != Role.COORDINATOR
                || user.getAccountStatus()
                        != AccountStatus.ACTIVE) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Active coordinator required");
        }

        return user;
    }

    // Validate allocation has not been collected
    private void validateReservedTask(
            DispatchTask task,
            Allocation allocation) {

        if (allocation.getStatus() != AllocationStatus.RESERVED
                || task.getPickedUpAt() != null
                || task.getDeliveredAt() != null) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Resources are no longer in reserved state");
        }
    }

    // Validate revised delivery schedule
    private void validateSchedule(
            DispatchLockService.LockedAllocation context,
            LocalDateTime plannedAt,
            LocalDateTime deliverBy) {

        AidNeed need = context.need();
        ResourceOffer offer = context.offer();

        if (context.partner().getVerificationStatus()
                != PartnerVerificationStatus.VERIFIED
                || need.getVerificationStatus()
                        != NeedVerificationStatus.VERIFIED) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Need or partner is not verified");
        }

        if (offer.getStatus() != ResourceOfferStatus.OPEN
                && offer.getStatus()
                        != ResourceOfferStatus.DEPLETED) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Resource offer is unavailable");
        }

        if (!plannedAt.isAfter(LocalDateTime.now())
                || !deliverBy.isAfter(plannedAt)
                || plannedAt.isBefore(offer.getAvailableFrom())
                || !deliverBy.isBefore(offer.getAvailableUntil())
                || need.getValidUntil() == null
                || !deliverBy.isBefore(need.getValidUntil())) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid revised dispatch schedule");
        }

        if (offer.getCategory().isPerishable()
                && offer.getExpiresAt() == null) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Missing resource expiry date");
        }

        if (offer.getExpiresAt() != null
                && !deliverBy.isBefore(offer.getExpiresAt())) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Revised delivery exceeds expiry date");
        }
    }

    // Create notification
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

    // Create audit event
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
}