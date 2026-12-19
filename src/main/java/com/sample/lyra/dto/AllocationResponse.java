package com.sample.lyra.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import com.sample.lyra.enums.AllocationStatus;

public record AllocationResponse(

    Long id,
    Long needId,
    Long offerId,
    Long partnerId,
    String organizationName,
    String categoryName,
    String areaName,
    String unit,
    BigDecimal allocatedQty,
    BigDecimal returnedQty,
    AllocationStatus status,
    Long createdById,
    LocalDateTime createdAt

) {
}