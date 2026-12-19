package com.sample.lyra.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CancelAllocationRequest(

    @NotBlank
    @Size(max = 1000)
    String reason

) {
}