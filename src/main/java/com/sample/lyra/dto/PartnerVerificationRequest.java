package com.sample.lyra.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import com.sample.lyra.enums.PartnerVerificationStatus;

public record PartnerVerificationRequest(

    @NotNull
    PartnerVerificationStatus status,

    @Size(max = 300)
    String reason

) {
}