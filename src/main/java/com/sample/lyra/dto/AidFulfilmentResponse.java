package com.sample.lyra.dto;

import java.math.BigDecimal;

import com.sample.lyra.enums.NeedVerificationStatus;

public record AidFulfilmentResponse(

    Long needId,
    String categoryName,
    String areaName,
    String unit,

    NeedVerificationStatus verificationStatus,

    BigDecimal requestedQty,
    BigDecimal confirmedQty,
    BigDecimal reservedQty,
    BigDecimal unfulfilledQty,
    BigDecimal unreservedQty,
    BigDecimal fulfilmentPercentage,

    String fulfilmentStatus

) {
}