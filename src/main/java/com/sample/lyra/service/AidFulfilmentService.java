package com.sample.lyra.service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;

import com.sample.lyra.dto.AidFulfilmentResponse;
import com.sample.lyra.entity.AidNeed;
import com.sample.lyra.enums.NeedVerificationStatus;
import com.sample.lyra.repository.AidNeedRepository;

import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AidFulfilmentService {

    private final AidNeedRepository aidNeedRepository;

    private final NeedQuantityService needQuantityService;

    public AidFulfilmentService(
            AidNeedRepository aidNeedRepository,
            NeedQuantityService needQuantityService) {

        this.aidNeedRepository = aidNeedRepository;
        this.needQuantityService = needQuantityService;
    }

    @Transactional(readOnly = true)
    @PreAuthorize("hasAnyRole('ADMIN', 'COORDINATOR')")
    public AidFulfilmentResponse getFulfilment(Long needId) {

        AidNeed need = aidNeedRepository.findById(needId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Aid need not found"));

        var quantities = needQuantityService.calculate(need);

        BigDecimal requestedQty = quantities.requestedQty();

        BigDecimal confirmedQty = quantities.confirmedQty();

        BigDecimal reservedQty = quantities.reservedQty();

        BigDecimal unfulfilledQty = requestedQty
                .subtract(confirmedQty)
                .max(BigDecimal.ZERO);

        BigDecimal unreservedQty = quantities.remainingQty();

        BigDecimal fulfilmentPercentage = BigDecimal.ZERO;

        if (requestedQty.signum() > 0) {

            fulfilmentPercentage = confirmedQty
                    .multiply(BigDecimal.valueOf(100))
                    .divide(requestedQty, 2, RoundingMode.HALF_UP)
                    .min(BigDecimal.valueOf(100));
        }

        String fulfilmentStatus;

        if (confirmedQty.compareTo(requestedQty) >= 0) {

            fulfilmentStatus = "FULFILLED";

        } else if (confirmedQty.signum() > 0) {

            fulfilmentStatus = "PARTIALLY_FULFILLED";

        } else {

            fulfilmentStatus = "UNFULFILLED";
        }

        NeedVerificationStatus verificationStatus =
                need.getVerificationStatus();

        if ((verificationStatus == NeedVerificationStatus.VERIFIED
                || verificationStatus == NeedVerificationStatus.SUBMITTED)
                && need.getValidUntil() != null
                && !need.getValidUntil().isAfter(LocalDateTime.now())) {

            verificationStatus = NeedVerificationStatus.EXPIRED;
        }

        return new AidFulfilmentResponse(
                need.getId(),
                need.getCategory().getCategoryName(),
                need.getArea().getAreaName(),
                need.getCategory().getUnit(),
                verificationStatus,
                requestedQty,
                confirmedQty,
                reservedQty,
                unfulfilledQty,
                unreservedQty,
                fulfilmentPercentage,
                fulfilmentStatus
        );
    }
}