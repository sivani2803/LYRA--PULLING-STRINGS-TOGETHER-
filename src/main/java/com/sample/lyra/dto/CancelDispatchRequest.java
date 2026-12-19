package com.sample.lyra.dto;

import jakarta.validation.constraints.*;

public record CancelDispatchRequest(

    @NotBlank
    @Size(max = 1000)
    String reason,

    @NotNull
    @AssertTrue
    Boolean stockStillWithPartner

) {
}