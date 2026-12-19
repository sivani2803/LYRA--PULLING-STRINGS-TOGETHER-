package com.sample.lyra.dto;

import com.sample.lyra.enums.DuplicateDecision;

import jakarta.validation.constraints.*;

public record DuplicateReviewRequest(

    @NotNull
    @Positive
    Long candidateNeedId,

    @NotNull
    @Positive
    Long canonicalNeedId,

    @NotNull
    DuplicateDecision decision,

    @NotBlank
    @Size(max = 2000)
    String remarks

) {
}