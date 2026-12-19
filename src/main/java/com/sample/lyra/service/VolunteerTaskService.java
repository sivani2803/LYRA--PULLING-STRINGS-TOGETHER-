package com.sample.lyra.service;

import java.time.LocalDateTime;
import java.util.Map;

import com.sample.lyra.dto.DispatchStatusUpdateRequest;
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
import com.sample.lyra.repository.AuditEventRepository;
import com.sample.lyra.repository.NotificationRepository;

import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@PreAuthorize("hasRole('VOLUNTEER')")
public class VolunteerTaskService {

    private final UserRepository userRepository;
    private final DispatchTaskRepository dispatchTaskRepository;
    private final AllocationRepository allocationRepository;
    private final AuditEventRepository auditEventRepository;
    private final NotificationRepository notificationRepository;
    private final DispatchLockService dispatchLockService;

    public VolunteerTaskService(
            UserRepository userRepository,
            DispatchTaskRepository dispatchTaskRepository,
            AllocationRepository allocationRepository,
            AuditEventRepository auditEventRepository,
            NotificationRepository notificationRepository,
            DispatchLockService dispatchLockService) {

        this.userRepository = userRepository;
        this.dispatchTaskRepository = dispatchTaskRepository;
        this.allocationRepository = allocationRepository;
        this.auditEventRepository = auditEventRepository;
        this.notificationRepository = notificationRepository;
        this.dispatchLockService = dispatchLockService;
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public DispatchResponse updateStatus(
            Long dispatchId,
            DispatchStatusUpdateRequest request,
            String email) {

        // Validate authenticated volunteer
        User volunteer = userRepository
                .findByEmailIgnoreCase(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED,
                        "Volunteer not found"));

        if (volunteer.getRole() != Role.VOLUNTEER
                || volunteer.getAccountStatus()
                        != AccountStatus.ACTIVE) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Active volunteer account required");
        }

        // Lock related dispatch records
        DispatchLockService.LockedDispatch locked =
                dispatchLockService.lockDispatch(dispatchId);

        DispatchTask task = locked.task();

        DispatchLockService.LockedAllocation context =
                locked.context();

        Allocation allocation = context.allocation();

        // Prevent volunteers accessing other volunteers' tasks
        if (!task.getVolunteer().getId()
                .equals(volunteer.getId())) {

            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Dispatch task not found");
        }

        DispatchStatus currentStatus = task.getStatus();
        DispatchStatus requestedStatus = request.status();

        String remarks = request.remarks() == null
                ? "" : request.remarks().trim();

        LocalDateTime now = LocalDateTime.now();

        // Restrict volunteer-controlled statuses
        if (requestedStatus != DispatchStatus.ACCEPTED
                && requestedStatus != DispatchStatus.DECLINED
                && requestedStatus != DispatchStatus.PICKED_UP
                && requestedStatus != DispatchStatus.DELIVERED
                && requestedStatus != DispatchStatus.UNDER_REVIEW) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Volunteer cannot set this status");
        }

        // Avoid repeated status updates
        if (currentStatus == requestedStatus) {

            return DispatchService.mapResponse(task);
        }

        switch (requestedStatus) {

            case ACCEPTED:

                requireStatus(
                        currentStatus,
                        DispatchStatus.ASSIGNED);

                validateBeforePickup(context, task, now);

                task.setStatus(DispatchStatus.ACCEPTED);
                task.setAcceptedAt(now);

                break;

            case DECLINED:

                if (currentStatus != DispatchStatus.ASSIGNED
                        && currentStatus != DispatchStatus.ACCEPTED) {

                    throw invalidTransition();
                }

                requireRemarks(remarks);

                if (allocation.getStatus()
                        != AllocationStatus.RESERVED) {

                    throw invalidTransition();
                }

                task.setStatus(DispatchStatus.DECLINED);

                break;

            case PICKED_UP:

                requireStatus(
                        currentStatus,
                        DispatchStatus.ACCEPTED);

                validateBeforePickup(context, task, now);

                if (now.isBefore(task.getPlannedAt())) {

                    throw new ResponseStatusException(
                            HttpStatus.CONFLICT,
                            "Scheduled pickup time has not arrived");
                }

                task.setPickedUpAt(now);
                task.setStatus(DispatchStatus.PICKED_UP);

                // Allocation is dispatched only after pickup
                allocation.setStatus(
                        AllocationStatus.DISPATCHED);

                allocationRepository.save(allocation);

                break;

            case DELIVERED:

                requireStatus(
                        currentStatus,
                        DispatchStatus.PICKED_UP);

                if (allocation.getStatus()
                        != AllocationStatus.DISPATCHED) {

                    throw invalidTransition();
                }

                task.setDeliveredAt(now);

                ResourceOffer offer = context.offer();

                boolean requiresReview =
                        !now.isBefore(task.getDeliverBy())

                        || (offer.getExpiresAt() != null
                            && !now.isBefore(offer.getExpiresAt()))

                        || context.need().getValidUntil() == null

                        || !now.isBefore(
                                context.need().getValidUntil())

                        || context.need().getVerificationStatus()
                                != NeedVerificationStatus.VERIFIED

                        || context.partner().getVerificationStatus()
                                != PartnerVerificationStatus.VERIFIED;

                if (requiresReview) {

                    task.setStatus(
                            DispatchStatus.UNDER_REVIEW);

                    remarks = remarks.isBlank()
                            ? "Delivery requires coordinator review"
                            : remarks;

                } else {

                    task.setStatus(DispatchStatus.DELIVERED);
                }

                break;

            case UNDER_REVIEW:

                if (currentStatus != DispatchStatus.PICKED_UP
                        && currentStatus != DispatchStatus.DELIVERED) {

                    throw invalidTransition();
                }

                if (allocation.getStatus()
                        != AllocationStatus.DISPATCHED) {

                    throw invalidTransition();
                }

                requireRemarks(remarks);

                task.setStatus(DispatchStatus.UNDER_REVIEW);

                break;

            default:

                throw invalidTransition();
        }

        DispatchTask saved =
                dispatchTaskRepository.saveAndFlush(task);

        // Audit status changes
        AuditEvent audit = new AuditEvent();

        audit.setActor(volunteer);
        audit.setEntityType("DISPATCH_TASK");
        audit.setEntityId(saved.getId());
        audit.setAction("DISPATCH_STATUS_UPDATED");

        audit.setDetails(Map.of(
                "previousStatus", currentStatus.name(),
                "requestedStatus", requestedStatus.name(),
                "newStatus", saved.getStatus().name(),
                "remarks", remarks
        ));

        auditEventRepository.save(audit);

        // Notify assigning coordinator
        Notification notification = new Notification();

        notification.setUser(task.getAssignedBy());
        notification.setNotificationType("DISPATCH_STATUS_UPDATED");

        notification.setMessage(
                "Dispatch task #" + saved.getId()
                        + " has changed to "
                        + saved.getStatus().name());

        notificationRepository.save(notification);

        return DispatchService.mapResponse(saved);
    }

    // Validate reservation and resources before pickup
    private void validateBeforePickup(
            DispatchLockService.LockedAllocation context,
            DispatchTask task,
            LocalDateTime now) {

        AidNeed need = context.need();
        ResourceOffer offer = context.offer();

        if (context.allocation().getStatus()
                != AllocationStatus.RESERVED) {

            throw invalidTransition();
        }

        if (need.getVerificationStatus()
                != NeedVerificationStatus.VERIFIED
                || need.getValidUntil() == null
                || !need.getValidUntil().isAfter(
                        task.getDeliverBy())) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Aid need is no longer valid for dispatch");
        }

        if (context.partner().getVerificationStatus()
                != PartnerVerificationStatus.VERIFIED) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Partner organization is not verified");
        }

        if (offer.getStatus() != ResourceOfferStatus.OPEN
                && offer.getStatus()
                        != ResourceOfferStatus.DEPLETED) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Resource offer is no longer eligible");
        }

        if (!task.getDeliverBy().isAfter(now)
                || !offer.getAvailableUntil()
                        .isAfter(task.getDeliverBy())
                || now.isBefore(offer.getAvailableFrom())) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Dispatch schedule is no longer valid");
        }

        if (offer.getCategory().isPerishable()
                && offer.getExpiresAt() == null) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Missing resource expiry date");
        }

        if (offer.getExpiresAt() != null
                && !offer.getExpiresAt()
                        .isAfter(task.getDeliverBy())) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Resource expires before delivery");
        }
    }

    // Validate previous status
    private void requireStatus(
            DispatchStatus current,
            DispatchStatus required) {

        if (current != required) {

            throw invalidTransition();
        }
    }

    // Require remarks for exceptions
    private void requireRemarks(String remarks) {

        if (remarks.isBlank()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Remarks are required for this action");
        }
    }

    private ResponseStatusException invalidTransition() {

        return new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Invalid dispatch status transition");
    }
}