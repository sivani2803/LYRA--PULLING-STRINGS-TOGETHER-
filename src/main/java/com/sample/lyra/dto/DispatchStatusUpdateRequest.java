package com.sample.lyra.dto;

import com.sample.lyra.enums.DispatchStatus;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record DispatchStatusUpdateRequest(

    @NotNull
    DispatchStatus status,

    @Size(max = 1000)
    String remarks

) {
}