package com.sample.lyra.service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Map;

import com.sample.lyra.dto.CancelAllocationRequest;
import com.sample.lyra.dto.AllocationCancellationResponse;

import com.sample.lyra.entity.Allocation;
import com.sample.lyra.entity.AidNeed;
import com.sample.lyra.entity.ResourceOffer;
import com.sample.lyra.entity.User;
import com.sample.lyra.entity.AuditEvent;
import com.sample.lyra.entity.Notification;

import com.sample.lyra.enums.AllocationStatus;
import com.sample.lyra.enums.ResourceOfferStatus;
import com.sample.lyra.enums.AccountStatus;
import com.sample.lyra.enums.Role;

import com.sample.lyra.repository.AllocationRepository;
import com.sample.lyra.repository.AidNeedRepository;
import com.sample.lyra.repository.ResourceOfferRepository;
import com.sample.lyra.repository.PartnerOrganizationRepository;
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
@PreAuthorize("hasRole('COORDINATOR')")
public class AllocationCancellationService {

    private final AllocationRepository allocationRepository;
    private final AidNeedRepository aidNeedRepository;
    private final ResourceOfferRepository resourceOfferRepository;
    private final PartnerOrganizationRepository partnerRepository;
    private final DispatchTaskRepository dispatchTaskRepository;
    private final UserRepository userRepository;
    private final AuditEventRepository auditEventRepository;
    private final NotificationRepository notificationRepository;

    public AllocationCancellationService(
            AllocationRepository allocationRepository,
            AidNeedRepository aidNeedRepository,
            ResourceOfferRepository resourceOfferRepository,
            PartnerOrganizationRepository partnerRepository,
            DispatchTaskRepository dispatchTaskRepository,
            UserRepository userRepository,
            AuditEventRepository auditEventRepository,
            NotificationRepository notificationRepository) {

        this.allocationRepository = allocationRepository;
        this.aidNeedRepository = aidNeedRepository;
        this.resourceOfferRepository = resourceOfferRepository;
        this.partnerRepository = partnerRepository;
        this.dispatchTaskRepository = dispatchTaskRepository;
        this.userRepository = userRepository;
        this.auditEventRepository = auditEventRepository;
        this.notificationRepository = notificationRepository;
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public AllocationCancellationResponse cancelAllocation(
            Long allocationId,
            CancelAllocationRequest request,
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

        // Get related entity IDs
        Long needId = allocationRepository
                .findNeedIdByAllocationId(allocationId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Allocation not found"));

        Long offerId = allocationRepository
                .findOfferIdByAllocationId(allocationId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Resource offer not found"));

        Long partnerId = resourceOfferRepository
                .findPartnerIdByOfferId(offerId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Partner not found"));

        // Lock related records in consistent order
        AidNeed need = aidNeedRepository
                .findByIdForUpdate(needId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Aid need not found"));

        partnerRepository.findByIdForUpdate(partnerId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Partner not found"));

        ResourceOffer offer = resourceOfferRepository
                .findByIdForUpdate(offerId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Resource offer not found"));

        Allocation allocation = allocationRepository
                .findByIdForUpdate(allocationId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Allocation not found"));

        // Prevent double cancellation
        if (allocation.getStatus() == AllocationStatus.CANCELLED) {

            return mapResponse(
                    allocation,
                    offer,
                    "Allocation has already been cancelled");
        }

        // Only reserved allocations can be cancelled here
        if (allocation.getStatus() != AllocationStatus.RESERVED) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Only reserved allocations can be cancelled");
        }

        // Check dispatch status
        if (dispatchTaskRepository
                .existsByAllocation_Id(allocationId)) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Allocation already has a dispatch task");
        }

        if (allocation.getReturnedQty() != null
                && allocation.getReturnedQty().signum() != 0) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Allocation contains previous stock returns");
        }

        LocalDateTime now = LocalDateTime.now();

        BigDecimal returnedQty = BigDecimal.ZERO;

        // Check whether resource can return to available stock
        if (canRestoreStock(offer, now)) {

            returnedQty = allocation.getAllocatedQty();

            BigDecimal updatedQty =
                    offer.getAvailableQty().add(returnedQty);

            if (updatedQty.compareTo(offer.getTotalQty()) > 0) {

                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "Stock recovery exceeds original quantity");
            }

            offer.setAvailableQty(updatedQty);

            // Reopen a depleted but still valid offer
            if (offer.getStatus() == ResourceOfferStatus.DEPLETED) {

                offer.setStatus(ResourceOfferStatus.OPEN);
            }
        }

        // Mark expired offers appropriately
        if ((offer.getStatus() == ResourceOfferStatus.OPEN
                || offer.getStatus() == ResourceOfferStatus.DEPLETED)
                && isExpired(offer, now)) {

            offer.setStatus(ResourceOfferStatus.EXPIRED);
        }

        resourceOfferRepository.save(offer);

        // Cancel allocation
        allocation.setReturnedQty(returnedQty);
        allocation.setStatus(AllocationStatus.CANCELLED);

        allocationRepository.saveAndFlush(allocation);

        // Record audit information
        AuditEvent audit = new AuditEvent();

        audit.setActor(coordinator);
        audit.setEntityType("ALLOCATION");
        audit.setEntityId(allocation.getId());
        audit.setAction("ALLOCATION_CANCELLED");

        audit.setDetails(Map.of(
                "reason", request.reason().trim(),
                "returnedQty", returnedQty,
                "offerId", offer.getId(),
                "needId", need.getId()
        ));

        auditEventRepository.save(audit);

        // Notify partner representatives
        for (User user : userRepository
                .findByPartnerOrganization_Id(partnerId)) {

            if (user.getAccountStatus() == AccountStatus.ACTIVE
                    && user.getRole() == Role.PARTNER) {

                sendNotification(
                        user,
                        "Allocation #" + allocationId
                                + " has been cancelled.");
            }
        }

        // Notify original need creator
        sendNotification(
                need.getCreatedBy(),
                "An allocation for aid need #" + needId
                        + " has been cancelled.");

        String message = returnedQty.signum() > 0
                ? "Allocation cancelled and stock restored"
                : "Allocation cancelled without restoring stock";

        return mapResponse(allocation, offer, message);
    }

    // Check whether the offer has expired
    private boolean isExpired(
            ResourceOffer offer,
            LocalDateTime now) {

        return !offer.getAvailableUntil().isAfter(now)
                || (offer.getExpiresAt() != null
                    && !offer.getExpiresAt().isAfter(now));
    }

    // Determine whether cancelled stock can be made available
    private boolean canRestoreStock(
            ResourceOffer offer,
            LocalDateTime now) {

        if (offer.getStatus() != ResourceOfferStatus.OPEN
                && offer.getStatus() != ResourceOfferStatus.DEPLETED) {

            return false;
        }

        if (isExpired(offer, now)) {

            return false;
        }

        if (offer.getCategory().isPerishable()
                && offer.getExpiresAt() == null) {

            return false;
        }

        return !offer.getAvailableFrom().isAfter(now);
    }

    // Create notification
    private void sendNotification(User user, String message) {

        Notification notification = new Notification();

        notification.setUser(user);
        notification.setNotificationType("ALLOCATION_CANCELLED");
        notification.setMessage(message);

        notificationRepository.save(notification);
    }

    // Map response
    private AllocationCancellationResponse mapResponse(
            Allocation allocation,
            ResourceOffer offer,
            String message) {

        return new AllocationCancellationResponse(
                allocation.getId(),
                allocation.getStatus(),
                allocation.getReturnedQty(),
                offer.getAvailableQty(),
                offer.getStatus(),
                message
        );
    }
}
