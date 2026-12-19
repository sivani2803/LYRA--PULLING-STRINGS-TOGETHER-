package com.sample.lyra.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public record DeliveryConfirmationRequest(

    @NotBlank
    @Pattern(
        regexp = "[0-9]{8}",
        message = "Acknowledgement code must contain 8 digits"
    )
    String code

) {
}