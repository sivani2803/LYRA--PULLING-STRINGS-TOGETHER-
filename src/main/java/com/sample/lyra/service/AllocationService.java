package com.sample.lyra.service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

import com.sample.lyra.dto.AllocationRequest;
import com.sample.lyra.dto.AllocationResponse;

import com.sample.lyra.entity.AidNeed;
import com.sample.lyra.entity.Allocation;
import com.sample.lyra.entity.ResourceOffer;
import com.sample.lyra.entity.PartnerOrganization;
import com.sample.lyra.entity.User;
import com.sample.lyra.entity.AuditEvent;
import com.sample.lyra.entity.Notification;

import com.sample.lyra.enums.AccountStatus;
import com.sample.lyra.enums.Role;
import com.sample.lyra.enums.AllocationStatus;
import com.sample.lyra.enums.NeedVerificationStatus;
import com.sample.lyra.enums.PartnerVerificationStatus;
import com.sample.lyra.enums.ResourceOfferStatus;

import com.sample.lyra.repository.AidNeedRepository;
import com.sample.lyra.repository.AllocationRepository;
import com.sample.lyra.repository.ResourceOfferRepository;
import com.sample.lyra.repository.PartnerOrganizationRepository;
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
public class AllocationService {

    private final AidNeedRepository aidNeedRepository;
    private final AllocationRepository allocationRepository;
    private final ResourceOfferRepository resourceOfferRepository;
    private final PartnerOrganizationRepository partnerRepository;
    private final UserRepository userRepository;
    private final AuditEventRepository auditEventRepository;
    private final NotificationRepository notificationRepository;
    private final NeedQuantityService needQuantityService;

    public AllocationService(
            AidNeedRepository aidNeedRepository,
            AllocationRepository allocationRepository,
            ResourceOfferRepository resourceOfferRepository,
            PartnerOrganizationRepository partnerRepository,
            UserRepository userRepository,
            AuditEventRepository auditEventRepository,
            NotificationRepository notificationRepository,
            NeedQuantityService needQuantityService) {

        this.aidNeedRepository = aidNeedRepository;
        this.allocationRepository = allocationRepository;
        this.resourceOfferRepository = resourceOfferRepository;
        this.partnerRepository = partnerRepository;
        this.userRepository = userRepository;
        this.auditEventRepository = auditEventRepository;
        this.notificationRepository = notificationRepository;
        this.needQuantityService = needQuantityService;
    }

    // Create resource allocation
    @PreAuthorize("hasRole('COORDINATOR')")
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public AllocationResponse createAllocation(
            Long needId,
            AllocationRequest request,
            String email) {

        User coordinator = getActiveUser(
                email, Role.COORDINATOR);

        // Lock the aid need
        AidNeed need = aidNeedRepository.findByIdForUpdate(needId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Aid need not found"));

        Long partnerId = resourceOfferRepository
                .findPartnerIdByOfferId(request.offerId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Resource offer not found"));

        // Lock the partner organization
        PartnerOrganization partner = partnerRepository
                .findByIdForUpdate(partnerId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Partner organization not found"));

        // Lock resource offer
        ResourceOffer offer = resourceOfferRepository
                .findByIdForUpdate(request.offerId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Resource offer not found"));

        if (!offer.getPartnerOrganization().getId()
                .equals(partner.getId())) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Resource offer ownership has changed");
        }

        LocalDateTime now = LocalDateTime.now();

        // Validate aid need
        if (need.getVerificationStatus()
                != NeedVerificationStatus.VERIFIED) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Aid need is not verified");
        }

        if (need.getValidUntil() == null
                || !need.getValidUntil().isAfter(now)) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Aid need has expired");
        }

        // Validate partner
        if (partner.getVerificationStatus()
                != PartnerVerificationStatus.VERIFIED) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Partner organization is not verified");
        }

        // Validate resource offer
        validateOffer(offer, now);

        // Check resource category
        if (!need.getCategory().getId()
                .equals(offer.getCategory().getId())) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Resource category does not match");
        }

        // Check service area
        if (!need.getArea().getId()
                .equals(offer.getArea().getId())) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Service area does not match");
        }

        BigDecimal quantity = request.allocatedQty();

        if (quantity == null || quantity.signum() <= 0) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Allocation quantity must be positive");
        }

        // Check available stock
        if (quantity.compareTo(offer.getAvailableQty()) > 0) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Insufficient resource quantity");
        }

        // Recalculate remaining need while holding locks
        NeedQuantityService.QuantitySummary summary =
                needQuantityService.calculate(need);

        if (quantity.compareTo(summary.remainingQty()) > 0) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Allocation exceeds remaining aid requirement");
        }

        // Deduct the reserved quantity from available stock
        BigDecimal newAvailableQty =
                offer.getAvailableQty().subtract(quantity);

        offer.setAvailableQty(newAvailableQty);

        if (newAvailableQty.signum() == 0) {

            offer.setStatus(ResourceOfferStatus.DEPLETED);
        }

        resourceOfferRepository.save(offer);

        // Create allocation record
        Allocation allocation = new Allocation();

        allocation.setNeed(need);
        allocation.setOffer(offer);
        allocation.setCreatedBy(coordinator);
        allocation.setAllocatedQty(quantity);
        allocation.setReturnedQty(BigDecimal.ZERO);
        allocation.setStatus(AllocationStatus.RESERVED);

        Allocation saved =
                allocationRepository.saveAndFlush(allocation);

        // Create audit event
        AuditEvent auditEvent = new AuditEvent();

        auditEvent.setActor(coordinator);
        auditEvent.setEntityType("ALLOCATION");
        auditEvent.setEntityId(saved.getId());
        auditEvent.setAction("RESOURCE_ALLOCATED");

        auditEvent.setDetails(Map.of(
                "needId", need.getId(),
                "offerId", offer.getId(),
                "allocatedQty", quantity,
                "availableQty", newAvailableQty
        ));

        auditEventRepository.save(auditEvent);

        // Notify partner representatives
        List<User> partnerUsers =
                userRepository.findByPartnerOrganization_Id(
                        partner.getId());

        for (User user : partnerUsers) {

            if (user.getAccountStatus() == AccountStatus.ACTIVE
                    && user.getRole() == Role.PARTNER) {

                sendNotification(
                        user,
                        "RESOURCE_ALLOCATED",
                        "Allocation #" + saved.getId()
                        + " has reserved " + quantity
                        + " " + offer.getCategory().getUnit()
                        + " from your resource offer.");
            }
        }

        // Notify need creator
        sendNotification(
                need.getCreatedBy(),
                "ALLOCATION_CREATED",
                "Resources have been reserved for aid need #"
                        + need.getId());

        return mapResponse(saved);
    }

    // Retrieve coordinator allocations
    @PreAuthorize("hasRole('COORDINATOR')")
    @Transactional(readOnly = true)
    public List<AllocationResponse> getAllocations(Long needId) {

        List<Allocation> allocations;

        if (needId == null) {

            allocations = allocationRepository.findAll();

        } else {

            allocations = allocationRepository.findByNeed_Id(needId);
        }

        return allocations.stream()
                .map(this::mapResponse)
                .toList();
    }

    // Retrieve allocations for logged-in partner
    @PreAuthorize("hasRole('PARTNER')")
    @Transactional(readOnly = true)
    public List<AllocationResponse> getPartnerAllocations(
            String email) {

        User user = getActiveUser(email, Role.PARTNER);

        if (user.getPartnerOrganization() == null) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "No partner organization associated");
        }

        return allocationRepository
                .findByOffer_PartnerOrganization_Id(
                        user.getPartnerOrganization().getId())
                .stream()
                .map(this::mapResponse)
                .toList();
    }

    // Validate authenticated user
    private User getActiveUser(String email, Role role) {

        User user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED,
                        "User not found"));

        if (user.getAccountStatus() != AccountStatus.ACTIVE
                || user.getRole() != role) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Invalid user account");
        }

        return user;
    }

    // Validate resource availability
    private void validateOffer(
            ResourceOffer offer,
            LocalDateTime now) {

        if (offer.getStatus() != ResourceOfferStatus.OPEN) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Resource offer is not open");
        }

        if (offer.getAvailableFrom().isAfter(now)
                || !offer.getAvailableUntil().isAfter(now)) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Resource is outside its availability period");
        }

        if (offer.getCategory().isPerishable()
                && offer.getExpiresAt() == null) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Perishable resource requires an expiry date");
        }

        if (offer.getExpiresAt() != null
                && !offer.getExpiresAt().isAfter(now)) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Resource has expired");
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

    // Convert entity into response DTO
    private AllocationResponse mapResponse(
            Allocation allocation) {

        ResourceOffer offer = allocation.getOffer();

        return new AllocationResponse(
                allocation.getId(),
                allocation.getNeed().getId(),
                offer.getId(),
                offer.getPartnerOrganization().getId(),
                offer.getPartnerOrganization()
                        .getOrganizationName(),
                offer.getCategory().getCategoryName(),
                offer.getArea().getAreaName(),
                offer.getCategory().getUnit(),
                allocation.getAllocatedQty(),
                allocation.getReturnedQty(),
                allocation.getStatus(),
                allocation.getCreatedBy().getId(),
                allocation.getCreatedAt()
        );
    }
}