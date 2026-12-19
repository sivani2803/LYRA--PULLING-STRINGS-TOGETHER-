package com.sample.lyra.dto;

import jakarta.validation.constraints.*;

public record PartnerRegisterRequest(

    // Representative details

    @NotBlank
    @Size(max = 100)
    String name,

    @NotBlank
    @Email
    @Size(max = 150)
    String email,

    @NotBlank
    @Size(min = 12, max = 72)
    String password,

    @Size(max = 15)
    String phone,

    // Organization details

    @NotBlank
    @Size(max = 150)
    String organizationName,

    @NotBlank
    @Size(max = 50)
    String organizationType,

    @Size(max = 100)
    String registrationNumber,

    @NotBlank
    @Email
    @Size(max = 150)
    String contactEmail,

    @Size(max = 15)
    String contactPhone,

    @NotNull
    @Positive
    Long serviceAreaId

) {
}