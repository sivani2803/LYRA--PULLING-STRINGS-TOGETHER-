package com.sample.lyra.dto;

import java.time.LocalDateTime;

import jakarta.validation.constraints.*;

public record DispatchAssignmentRequest(

    @NotNull
    @Positive
    Long allocationId,

    @NotNull
    @Positive
    Long volunteerId,

    @NotBlank
    @Size(max = 2000)
    String pickupInstructions,

    @NotBlank
    @Size(max = 2000)
    String deliveryInstructions,

    @NotNull
    @Future
    LocalDateTime plannedAt,

    @NotNull
    @Future
    LocalDateTime deliverBy

) {
}