package com.sample.lyra.service;

import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Map;

import com.sample.lyra.dto.DispatchAssignmentRequest;
import com.sample.lyra.dto.DispatchResponse;
import com.sample.lyra.dto.VolunteerResponse;

import com.sample.lyra.entity.DispatchTask;
import com.sample.lyra.entity.Allocation;
import com.sample.lyra.entity.ResourceOffer;
import com.sample.lyra.entity.AidNeed;
import com.sample.lyra.entity.User;
import com.sample.lyra.entity.AuditEvent;
import com.sample.lyra.entity.Notification;

import com.sample.lyra.enums.Role;
import com.sample.lyra.enums.AccountStatus;
import com.sample.lyra.enums.AllocationStatus;
import com.sample.lyra.enums.DispatchStatus;
import com.sample.lyra.enums.NeedVerificationStatus;
import com.sample.lyra.enums.ResourceOfferStatus;
import com.sample.lyra.enums.PartnerVerificationStatus;

import com.sample.lyra.repository.DispatchTaskRepository;
import com.sample.lyra.repository.UserRepository;
import com.sample.lyra.repository.AuditEventRepository;
import com.sample.lyra.repository.NotificationRepository;

import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class DispatchService {

    private final DispatchTaskRepository dispatchTaskRepository;
    private final UserRepository userRepository;
    private final AuditEventRepository auditEventRepository;
    private final NotificationRepository notificationRepository;
    private final DispatchLockService dispatchLockService;

    public DispatchService(
            DispatchTaskRepository dispatchTaskRepository,
            UserRepository userRepository,
            AuditEventRepository auditEventRepository,
            NotificationRepository notificationRepository,
            DispatchLockService dispatchLockService) {

        this.dispatchTaskRepository = dispatchTaskRepository;
        this.userRepository = userRepository;
        this.auditEventRepository = auditEventRepository;
        this.notificationRepository = notificationRepository;
        this.dispatchLockService = dispatchLockService;
    }

    // Retrieve active volunteers
    @PreAuthorize("hasRole('COORDINATOR')")
    @Transactional(readOnly = true)
    public List<VolunteerResponse> getVolunteers() {

        return userRepository.findByRoleAndAccountStatus(
                        Role.VOLUNTEER,
                        AccountStatus.ACTIVE)
                .stream()
                .map(user -> new VolunteerResponse(
                        user.getId(),
                        user.getName()))
                .toList();
    }

    // Assign a volunteer to an allocation
    @PreAuthorize("hasRole('COORDINATOR')")
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public DispatchResponse assignVolunteer(
            DispatchAssignmentRequest request,
            String email) {

        User coordinator = getActiveUser(
                email, Role.COORDINATOR);

        DispatchLockService.LockedAllocation context =
                dispatchLockService.lockAllocation(
                        request.allocationId());

        Allocation allocation = context.allocation();
        AidNeed need = context.need();
        ResourceOffer offer = context.offer();

        // Check allocation status
        if (allocation.getStatus() != AllocationStatus.RESERVED) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Allocation must be reserved");
        }

        // Prevent multiple dispatch tasks
        if (dispatchTaskRepository
                .existsByAllocation_Id(allocation.getId())) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Dispatch task already exists for allocation");
        }

        // Check volunteer
        User volunteer = userRepository
                .findByIdForUpdate(request.volunteerId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Volunteer not found"));

        if (volunteer.getRole() != Role.VOLUNTEER
                || volunteer.getAccountStatus()
                        != AccountStatus.ACTIVE) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Selected volunteer is not active");
        }

        // Check partner verification
        if (context.partner().getVerificationStatus()
                != PartnerVerificationStatus.VERIFIED) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Partner organization is not verified");
        }

        // Check aid need verification
        if (need.getVerificationStatus()
                != NeedVerificationStatus.VERIFIED) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Aid need is not verified");
        }

        // A depleted offer may still have reserved stock
        if (offer.getStatus() != ResourceOfferStatus.OPEN
                && offer.getStatus()
                        != ResourceOfferStatus.DEPLETED) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Resource offer is no longer eligible");
        }

        // Validate dispatch schedule
        LocalDateTime now = LocalDateTime.now();

        LocalDateTime plannedAt = request.plannedAt()
                .truncatedTo(ChronoUnit.SECONDS);

        LocalDateTime deliverBy = request.deliverBy()
                .truncatedTo(ChronoUnit.SECONDS);

        if (!plannedAt.isAfter(now)
                || !deliverBy.isAfter(plannedAt)) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid dispatch schedule");
        }

        if (plannedAt.isBefore(offer.getAvailableFrom())
                || !deliverBy.isBefore(offer.getAvailableUntil())
                || need.getValidUntil() == null
                || !deliverBy.isBefore(need.getValidUntil())) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Schedule exceeds resource or need validity");
        }

        if (offer.getCategory().isPerishable()
                && offer.getExpiresAt() == null) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Perishable resource requires an expiry date");
        }

        if (offer.getExpiresAt() != null
                && !deliverBy.isBefore(offer.getExpiresAt())) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Delivery must occur before resource expiry");
        }

        // Create dispatch task
        DispatchTask task = new DispatchTask();

        task.setAllocation(allocation);
        task.setVolunteer(volunteer);
        task.setAssignedBy(coordinator);
        task.setPickupInstructions(
                request.pickupInstructions().trim());

        task.setDeliveryInstructions(
                request.deliveryInstructions().trim());

        task.setPlannedAt(plannedAt);
        task.setDeliverBy(deliverBy);
        task.setStatus(DispatchStatus.ASSIGNED);
        task.setAckAttempts(0);

        DispatchTask saved =
                dispatchTaskRepository.saveAndFlush(task);

        // Notify volunteer
        Notification notification = new Notification();

        notification.setUser(volunteer);
        notification.setNotificationType("DISPATCH_ASSIGNED");
        notification.setMessage(
                "You have been assigned dispatch task #"
                        + saved.getId());

        notificationRepository.save(notification);

        // Record audit event
        AuditEvent audit = new AuditEvent();

        audit.setActor(coordinator);
        audit.setEntityType("DISPATCH_TASK");
        audit.setEntityId(saved.getId());
        audit.setAction("VOLUNTEER_ASSIGNED");

        audit.setDetails(Map.of(
                "allocationId", allocation.getId(),
                "volunteerId", volunteer.getId(),
                "plannedAt", plannedAt.toString(),
                "deliverBy", deliverBy.toString()
        ));

        auditEventRepository.save(audit);

        return mapResponse(saved);
    }

    // Coordinator views all dispatch tasks
    @PreAuthorize("hasRole('COORDINATOR')")
    @Transactional(readOnly = true)
    public List<DispatchResponse> getDispatches() {

        return dispatchTaskRepository.findAll()
                .stream()
                .map(DispatchService::mapResponse)
                .toList();
    }

    // Volunteer views only their assigned tasks
    @PreAuthorize("hasRole('VOLUNTEER')")
    @Transactional(readOnly = true)
    public List<DispatchResponse> getVolunteerDispatches(
            String email) {

        User volunteer = getActiveUser(
                email, Role.VOLUNTEER);

        return dispatchTaskRepository
                .findByVolunteer_Id(volunteer.getId())
                .stream()
                .map(DispatchService::mapResponse)
                .toList();
    }

    // Verify authenticated user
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

    // Map dispatch task into response DTO
    public static DispatchResponse mapResponse(
            DispatchTask task) {

        Allocation allocation = task.getAllocation();
        ResourceOffer offer = allocation.getOffer();

        return new DispatchResponse(
                task.getId(),
                allocation.getId(),
                allocation.getNeed().getId(),
                task.getVolunteer().getId(),
                task.getVolunteer().getName(),
                task.getAssignedBy().getId(),
                offer.getPartnerOrganization()
                        .getOrganizationName(),
                offer.getCategory().getCategoryName(),
                allocation.getNeed().getArea().getAreaName(),
                allocation.getAllocatedQty(),
                offer.getCategory().getUnit(),
                task.getPickupInstructions(),
                task.getDeliveryInstructions(),
                task.getPlannedAt(),
                task.getDeliverBy(),
                task.getStatus(),
                task.getAcceptedAt(),
                task.getPickedUpAt(),
                task.getDeliveredAt()
        );
    }
}