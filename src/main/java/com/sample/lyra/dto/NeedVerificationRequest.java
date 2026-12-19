package com.sample.lyra.dto;

import com.sample.lyra.enums.NeedVerificationStatus;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record NeedVerificationRequest(

    @NotNull
    NeedVerificationStatus status,

    @Size(max = 300)
    String reason

) {
}