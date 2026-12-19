package com.sample.lyra.service;

import java.math.BigDecimal;

import com.sample.lyra.entity.AidNeed;
import com.sample.lyra.entity.Allocation;
import com.sample.lyra.enums.AllocationStatus;

import com.sample.lyra.repository.AllocationRepository;
import com.sample.lyra.repository.DeliveryProofRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class NeedQuantityService {

    private final AllocationRepository allocationRepository;
    private final DeliveryProofRepository deliveryProofRepository;

    public NeedQuantityService(
            AllocationRepository allocationRepository,
            DeliveryProofRepository deliveryProofRepository) {

        this.allocationRepository = allocationRepository;
        this.deliveryProofRepository = deliveryProofRepository;
    }

    @Transactional(readOnly = true)
    public QuantitySummary calculate(AidNeed need) {

        BigDecimal confirmedQty =
                deliveryProofRepository.sumConfirmedQuantity(
                        need.getId());

        if (confirmedQty == null) {
            confirmedQty = BigDecimal.ZERO;
        }

        BigDecimal reservedQty = allocationRepository
                .findByNeed_Id(need.getId())
                .stream()
                .filter(allocation ->
                        allocation.getStatus()
                                == AllocationStatus.RESERVED
                        || allocation.getStatus()
                                == AllocationStatus.DISPATCHED)
                .map(this::getNetAllocatedQuantity)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal remainingQty = need.getRequestedQty()
                .subtract(confirmedQty)
                .subtract(reservedQty)
                .max(BigDecimal.ZERO);

        return new QuantitySummary(
                need.getRequestedQty(),
                confirmedQty,
                reservedQty,
                remainingQty
        );
    }

    private BigDecimal getNetAllocatedQuantity(
            Allocation allocation) {

        BigDecimal returnedQty = allocation.getReturnedQty();

        if (returnedQty == null) {
            returnedQty = BigDecimal.ZERO;
        }

        return allocation.getAllocatedQty()
                .subtract(returnedQty);
    }

    public record QuantitySummary(
            BigDecimal requestedQty,
            BigDecimal confirmedQty,
            BigDecimal reservedQty,
            BigDecimal remainingQty
    ) {
    }
}