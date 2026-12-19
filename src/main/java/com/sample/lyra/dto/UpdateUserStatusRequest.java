package com.sample.lyra.dto;

import com.sample.lyra.enums.AccountStatus;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record UpdateUserStatusRequest(

    @NotNull
    AccountStatus status,

    @Size(max = 300)
    String reason

) {
}