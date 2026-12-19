package com.sample.lyra.service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

import com.sample.lyra.dto.ResourceMatchResponse;
import com.sample.lyra.dto.NeedMatchingResponse;

import com.sample.lyra.entity.AidNeed;
import com.sample.lyra.entity.ResourceOffer;

import com.sample.lyra.enums.NeedVerificationStatus;
import com.sample.lyra.enums.PartnerVerificationStatus;
import com.sample.lyra.enums.ResourceOfferStatus;

import com.sample.lyra.repository.AidNeedRepository;
import com.sample.lyra.repository.ResourceOfferRepository;

import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@PreAuthorize("hasRole('COORDINATOR')")
public class ResourceMatchingService {

    private final AidNeedRepository aidNeedRepository;
    private final ResourceOfferRepository resourceOfferRepository;
    private final NeedQuantityService needQuantityService;

    public ResourceMatchingService(
            AidNeedRepository aidNeedRepository,
            ResourceOfferRepository resourceOfferRepository,
            NeedQuantityService needQuantityService) {

        this.aidNeedRepository = aidNeedRepository;
        this.resourceOfferRepository = resourceOfferRepository;
        this.needQuantityService = needQuantityService;
    }

    @Transactional(readOnly = true)
    public NeedMatchingResponse getMatches(Long needId) {

        LocalDateTime now = LocalDateTime.now();

        AidNeed need = aidNeedRepository.findById(needId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Aid need not found"));

        // Only verified needs are eligible
        if (need.getVerificationStatus()
                != NeedVerificationStatus.VERIFIED) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Aid need must be verified before matching");
        }

        // Check need validity
        if (need.getValidUntil() == null
                || !need.getValidUntil().isAfter(now)) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Aid need has expired");
        }

        // Calculate remaining requirement
        NeedQuantityService.QuantitySummary quantities =
                needQuantityService.calculate(need);

        BigDecimal remainingQty = quantities.remainingQty();

        if (remainingQty.signum() == 0) {

            return new NeedMatchingResponse(
                    need.getId(),
                    quantities.requestedQty(),
                    quantities.confirmedQty(),
                    quantities.reservedQty(),
                    BigDecimal.ZERO,
                    BigDecimal.ZERO,
                    BigDecimal.ZERO,
                    List.of()
            );
        }

        // Find matching resource offers
        List<ResourceOffer> eligibleOffers =
                resourceOfferRepository
                    .findByCategory_IdAndArea_IdAndStatus(
                        need.getCategory().getId(),
                        need.getArea().getId(),
                        ResourceOfferStatus.OPEN)
                    .stream()
                    .filter(offer -> isEligible(offer, now))
                    .sorted(
                        Comparator.comparing(this::getOfferDeadline)
                            .thenComparing(
                                ResourceOffer::getAvailableQty,
                                Comparator.reverseOrder())
                            .thenComparing(ResourceOffer::getId)
                    )
                    .toList();

        List<ResourceMatchResponse> matches =
                new ArrayList<>();

        BigDecimal uncoveredQty = remainingQty;

        // Generate suggested resource distribution
        for (ResourceOffer offer : eligibleOffers) {

            BigDecimal suggestedQty =
                    uncoveredQty.min(offer.getAvailableQty());

            LocalDateTime deliveryDeadline =
                    getOfferDeadline(offer);

            if (need.getValidUntil().isBefore(deliveryDeadline)) {
                deliveryDeadline = need.getValidUntil();
            }

            matches.add(new ResourceMatchResponse(
                    offer.getId(),
                    offer.getPartnerOrganization().getId(),
                    offer.getPartnerOrganization()
                            .getOrganizationName(),
                    offer.getCategory().getCategoryName(),
                    offer.getArea().getAreaName(),
                    offer.getCategory().getUnit(),
                    offer.getAvailableQty(),
                    suggestedQty,
                    offer.getAvailableUntil(),
                    offer.getExpiresAt(),
                    deliveryDeadline
            ));

            uncoveredQty = uncoveredQty.subtract(suggestedQty);
        }

        BigDecimal suggestedTotalQty =
                remainingQty.subtract(uncoveredQty);

        return new NeedMatchingResponse(
                need.getId(),
                quantities.requestedQty(),
                quantities.confirmedQty(),
                quantities.reservedQty(),
                remainingQty,
                suggestedTotalQty,
                uncoveredQty,
                matches
        );
    }

    // Check resource eligibility
    private boolean isEligible(
            ResourceOffer offer,
            LocalDateTime now) {

        if (offer.getPartnerOrganization()
                .getVerificationStatus()
                != PartnerVerificationStatus.VERIFIED) {

            return false;
        }

        if (offer.getStatus() != ResourceOfferStatus.OPEN) {
            return false;
        }

        if (offer.getAvailableQty().signum() <= 0) {
            return false;
        }

        if (offer.getAvailableFrom().isAfter(now)) {
            return false;
        }

        if (!offer.getAvailableUntil().isAfter(now)) {
            return false;
        }

        if (offer.getCategory().isPerishable()
                && offer.getExpiresAt() == null) {

            return false;
        }

        if (offer.getExpiresAt() != null
                && !offer.getExpiresAt().isAfter(now)) {

            return false;
        }

        return true;
    }

    // Earliest usable deadline
    private LocalDateTime getOfferDeadline(ResourceOffer offer) {

        LocalDateTime deadline = offer.getAvailableUntil();

        if (offer.getExpiresAt() != null
                && offer.getExpiresAt().isBefore(deadline)) {

            deadline = offer.getExpiresAt();
        }

        return deadline;
    }
}