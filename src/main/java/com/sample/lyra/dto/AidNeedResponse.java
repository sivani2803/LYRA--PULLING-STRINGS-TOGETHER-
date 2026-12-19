package com.sample.lyra.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import com.sample.lyra.enums.Urgency;
import com.sample.lyra.enums.NeedVerificationStatus;

public record AidNeedResponse(

    Long id,
    Long categoryId,
    String categoryName,
    String unit,
    Long areaId,
    String areaName,
    Long createdById,
    String description,
    BigDecimal requestedQty,
    String groupSizeBand,
    Urgency urgency,
    NeedVerificationStatus verificationStatus,
    Long verifiedById,
    LocalDateTime verifiedAt,
    LocalDateTime validUntil,
    LocalDateTime createdAt

) {
}