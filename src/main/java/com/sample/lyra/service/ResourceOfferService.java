package com.sample.lyra.service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Map;

import com.sample.lyra.dto.ResourceOfferRequest;
import com.sample.lyra.dto.ResourceOfferResponse;
import com.sample.lyra.dto.UpdateResourceOfferRequest;

import com.sample.lyra.entity.*;
import com.sample.lyra.enums.*;
import com.sample.lyra.repository.*;

import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@PreAuthorize("hasRole('PARTNER')")
public class ResourceOfferService {

    private final ResourceOfferRepository offerRepository;

    private final PartnerOrganizationRepository partnerRepository;

    private final ResourceCategoryRepository categoryRepository;

    private final ServiceAreaRepository serviceAreaRepository;

    private final UserRepository userRepository;

    private final AuditEventRepository auditEventRepository;

    private final AllocationRepository allocationRepository;

    // Constructor

    public ResourceOfferService(

            ResourceOfferRepository offerRepository,
            PartnerOrganizationRepository partnerRepository,
            ResourceCategoryRepository categoryRepository,
            ServiceAreaRepository serviceAreaRepository,
            UserRepository userRepository,
            AuditEventRepository auditEventRepository,
            AllocationRepository allocationRepository) {

        this.offerRepository = offerRepository;
        this.partnerRepository = partnerRepository;
        this.categoryRepository = categoryRepository;
        this.serviceAreaRepository = serviceAreaRepository;
        this.userRepository = userRepository;
        this.auditEventRepository = auditEventRepository;
        this.allocationRepository = allocationRepository;
    }

    // 1. CREATE RESOURCE OFFER

    @Transactional
    public ResourceOfferResponse createOffer(

            ResourceOfferRequest request,
            String email) {

        User user = getPartnerUser(email);

        PartnerOrganization partner = getLockedPartner(user);

        // Check partner verification

        if (partner.getVerificationStatus()
                != PartnerVerificationStatus.VERIFIED) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Organization must be verified first"
            );
        }

        // Find category

        ResourceCategory category = categoryRepository
                .findById(request.categoryId())
                .orElseThrow(() ->
                    new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Resource category not found"
                    )
                );

        // Find service area

        ServiceArea area = serviceAreaRepository
                .findById(request.areaId())
                .orElseThrow(() ->
                    new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Service area not found"
                    )
                );

        LocalDateTime now = LocalDateTime.now()
                .truncatedTo(ChronoUnit.SECONDS);

        LocalDateTime availableFrom =
                request.availableFrom() == null
                ? now
                : request.availableFrom()
                    .truncatedTo(ChronoUnit.SECONDS);

        LocalDateTime availableUntil =
                request.availableUntil()
                    .truncatedTo(ChronoUnit.SECONDS);

        LocalDateTime expiresAt =
                request.expiresAt() == null
                ? null
                : request.expiresAt()
                    .truncatedTo(ChronoUnit.SECONDS);

        // Perishable resources require expiry date

        if (category.isPerishable() && expiresAt == null) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Expiry date is required"
            );
        }

        validateAvailability(
                availableFrom,
                availableUntil,
                expiresAt
        );

        // Create offer

        ResourceOffer offer = new ResourceOffer();

        offer.setPartnerOrganization(partner);

        offer.setCategory(category);

        offer.setArea(area);

        offer.setDescription(request.description());

        offer.setTotalQty(request.totalQty());

        offer.setAvailableQty(request.totalQty());

        offer.setAvailableFrom(availableFrom);

        offer.setAvailableUntil(availableUntil);

        offer.setExpiresAt(expiresAt);

        offer.setStatus(ResourceOfferStatus.OPEN);

        ResourceOffer savedOffer =
                offerRepository.saveAndFlush(offer);

        // Record audit event

        saveAuditEvent(
                user,
                savedOffer,
                "RESOURCE_OFFER_CREATED"
        );

        return mapToResponse(savedOffer);
    }

    // 2. VIEW OWN RESOURCE OFFERS

    @Transactional(readOnly = true)
    public List<ResourceOfferResponse> getMyOffers(
            String email) {

        User user = getPartnerUser(email);

        Long partnerId =
                user.getPartnerOrganization().getId();

        return offerRepository

                .findByPartnerOrganization_Id(partnerId)

                .stream()

                .map(this::mapToResponse)

                .toList();
    }

    // 3. UPDATE OR CLOSE RESOURCE OFFER

    @Transactional
    public ResourceOfferResponse updateOffer(

            Long offerId,

            UpdateResourceOfferRequest request,

            String email) {

        User user = getPartnerUser(email);

        PartnerOrganization partner =
                getLockedPartner(user);

        // Lock selected resource offer

        ResourceOffer offer = offerRepository

                .findByIdForUpdate(offerId)

                .orElseThrow(() ->
                    new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Resource offer not found"
                    )
                );

        // Verify offer ownership

        if (!offer.getPartnerOrganization()
                .getId().equals(partner.getId())) {

            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Resource offer not found"
            );
        }

        boolean closing = Boolean.TRUE.equals(
                request.close()
        );

        // Cannot update and close together

        if (closing &&
            (request.description() != null ||
             request.totalQty() != null ||
             request.availableUntil() != null)) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Cannot edit and close an offer together"
            );
        }

        // Avoid duplicate closing actions

        if (closing &&
            offer.getStatus() == ResourceOfferStatus.CLOSED) {

            return mapToResponse(offer);
        }

        ResourceOfferStatus effectiveStatus =
                getEffectiveStatus(offer);

        // Closed and expired offers cannot be edited

        if (effectiveStatus == ResourceOfferStatus.CLOSED ||
            effectiveStatus == ResourceOfferStatus.EXPIRED) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Resource offer is no longer editable"
            );
        }

        String action;

        if (closing) {

            // Close offer

            offer.setStatus(ResourceOfferStatus.CLOSED);

            action = "RESOURCE_OFFER_CLOSED";

        } else {

            // Check partner verification

            if (partner.getVerificationStatus()
                    != PartnerVerificationStatus.VERIFIED) {

                throw new ResponseStatusException(
                        HttpStatus.FORBIDDEN,
                        "Partner verification required"
                );
            }

            // Prevent editing previously allocated resources

            if (allocationRepository
                    .existsByOffer_Id(offerId)) {

                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "Offer already has allocation history"
                );
            }

            // Check if update fields are provided

            if (request.description() == null &&
                request.totalQty() == null &&
                request.availableUntil() == null) {

                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "No update fields provided"
                );
            }

            // Update description

            if (request.description() != null) {

                offer.setDescription(
                        request.description()
                );
            }

            // Update quantity

            if (request.totalQty() != null) {

                BigDecimal newQuantity =
                        request.totalQty();

                offer.setTotalQty(newQuantity);

                offer.setAvailableQty(newQuantity);

                offer.setStatus(ResourceOfferStatus.OPEN);
            }

            // Update availability deadline

            if (request.availableUntil() != null) {

                LocalDateTime newDeadline =
                        request.availableUntil()
                            .truncatedTo(ChronoUnit.SECONDS);

                validateAvailability(

                        offer.getAvailableFrom(),

                        newDeadline,

                        offer.getExpiresAt()
                );

                offer.setAvailableUntil(newDeadline);
            }

            action = "RESOURCE_OFFER_UPDATED";
        }

        ResourceOffer savedOffer =
                offerRepository.saveAndFlush(offer);

        saveAuditEvent(user, savedOffer, action);

        return mapToResponse(savedOffer);
    }

    // 4. VALIDATE PARTNER ACCOUNT

    private User getPartnerUser(String email) {

        User user = userRepository

                .findByEmailIgnoreCase(email)

                .orElseThrow(() ->
                    new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED,
                        "User not found"
                    )
                );

        if (user.getRole() != Role.PARTNER ||

            user.getAccountStatus() != AccountStatus.ACTIVE ||

            user.getPartnerOrganization() == null) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Partner access required"
            );
        }

        return user;
    }

    // 5. LOCK PARTNER ORGANIZATION

    private PartnerOrganization getLockedPartner(User user) {

        return partnerRepository

                .findByIdForUpdate(
                    user.getPartnerOrganization().getId()
                )

                .orElseThrow(() ->
                    new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Partner not found"
                    )
                );
    }

    // 6. VALIDATE AVAILABILITY AND EXPIRY

    private void validateAvailability(

            LocalDateTime availableFrom,

            LocalDateTime availableUntil,

            LocalDateTime expiresAt) {

        LocalDateTime now = LocalDateTime.now();

        if (!availableUntil.isAfter(availableFrom) ||

            !availableUntil.isAfter(now)) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid availability period"
            );
        }

        if (expiresAt != null &&

            (!expiresAt.isAfter(availableFrom) ||

             !expiresAt.isAfter(now) ||

             availableUntil.isAfter(expiresAt))) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid expiry date"
            );
        }
    }

    // 7. CALCULATE EFFECTIVE OFFER STATUS

    private ResourceOfferStatus getEffectiveStatus(
            ResourceOffer offer) {

        LocalDateTime now = LocalDateTime.now();

        ResourceOfferStatus status = offer.getStatus();

        if ((status == ResourceOfferStatus.OPEN ||

             status == ResourceOfferStatus.DEPLETED) &&

            (!offer.getAvailableUntil().isAfter(now) ||

             (offer.getExpiresAt() != null &&

              !offer.getExpiresAt().isAfter(now)))) {

            return ResourceOfferStatus.EXPIRED;
        }

        return status;
    }

    // 8. SAVE AUDIT EVENT

    private void saveAuditEvent(

            User user,

            ResourceOffer offer,

            String action) {

        AuditEvent auditEvent = new AuditEvent();

        auditEvent.setActor(user);

        auditEvent.setEntityType("RESOURCE_OFFER");

        auditEvent.setEntityId(offer.getId());

        auditEvent.setAction(action);

        auditEvent.setDetails(Map.of(

                "categoryId", offer.getCategory().getId(),

                "areaId", offer.getArea().getId(),

                "status", offer.getStatus().name(),

                "totalQty", offer.getTotalQty(),

                "availableQty", offer.getAvailableQty(),

                "availableUntil",
                    offer.getAvailableUntil().toString()
        ));

        auditEventRepository.save(auditEvent);
    }

    // 9. CONVERT ENTITY TO RESPONSE DTO

    private ResourceOfferResponse mapToResponse(
            ResourceOffer offer) {

        return new ResourceOfferResponse(

            offer.getId(),

            offer.getPartnerOrganization().getId(),

            offer.getCategory().getId(),

            offer.getCategory().getCategoryName(),

            offer.getCategory().getUnit(),

            offer.getArea().getId(),

            offer.getArea().getAreaName(),

            offer.getDescription(),

            offer.getTotalQty(),

            offer.getAvailableQty(),

            offer.getAvailableFrom(),

            offer.getAvailableUntil(),

            offer.getExpiresAt(),

            getEffectiveStatus(offer),

            offer.getCreatedAt()
        );
    }
}