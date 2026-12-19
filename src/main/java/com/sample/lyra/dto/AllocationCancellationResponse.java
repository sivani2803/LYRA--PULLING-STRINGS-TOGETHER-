package com.sample.lyra.dto;

import java.math.BigDecimal;

import com.sample.lyra.enums.AllocationStatus;
import com.sample.lyra.enums.ResourceOfferStatus;

public record AllocationCancellationResponse(

    Long allocationId,
    AllocationStatus allocationStatus,
    BigDecimal returnedQty,
    BigDecimal offerAvailableQty,
    ResourceOfferStatus offerStatus,
    String message

) {
}