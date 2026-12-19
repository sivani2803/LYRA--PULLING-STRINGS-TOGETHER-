package com.sample.lyra.dto;

import java.math.BigDecimal;

import com.sample.lyra.enums.DispatchStatus;
import com.sample.lyra.enums.AllocationStatus;

public record DeliveryReviewResponse(

    Long dispatchId,
    Long allocationId,
    DispatchStatus dispatchStatus,
    AllocationStatus allocationStatus,
    BigDecimal confirmedQty,
    BigDecimal returnedQty,
    BigDecimal notRestockedQty,
    BigDecimal remainingUnreservedQty,
    DeliveryProofResponse proof

) {
}