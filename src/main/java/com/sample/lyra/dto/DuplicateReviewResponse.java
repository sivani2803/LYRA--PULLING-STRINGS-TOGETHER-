package com.sample.lyra.dto;

import java.time.LocalDateTime;

import com.sample.lyra.enums.DuplicateDecision;

public record DuplicateReviewResponse(

    Long id,
    Long candidateNeedId,
    Long canonicalNeedId,
    Long reviewedById,
    DuplicateDecision decision,
    String remarks,
    LocalDateTime reviewedAt

) {
}