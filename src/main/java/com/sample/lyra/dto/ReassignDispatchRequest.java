package com.sample.lyra.dto;

import java.time.LocalDateTime;

import jakarta.validation.constraints.*;

public record ReassignDispatchRequest(

    @NotNull
    @Positive
    Long volunteerId,

    @NotNull
    @Future
    LocalDateTime plannedAt,

    @NotNull
    @Future
    LocalDateTime deliverBy,

    @NotBlank
    @Size(max = 1000)
    String reason

) {
}