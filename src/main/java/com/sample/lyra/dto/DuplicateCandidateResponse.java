package com.sample.lyra.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import com.sample.lyra.enums.NeedVerificationStatus;
import com.sample.lyra.enums.Urgency;

public record DuplicateCandidateResponse(

    Long needId,
    String categoryName,
    String areaName,
    String description,
    BigDecimal requestedQty,
    String groupSizeBand,
    Urgency urgency,
    NeedVerificationStatus verificationStatus,
    LocalDateTime createdAt

) {
}