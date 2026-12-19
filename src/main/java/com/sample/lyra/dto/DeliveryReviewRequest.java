package com.sample.lyra.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import jakarta.validation.constraints.*;

public record DeliveryReviewRequest(

    @NotNull
    @DecimalMin("0.00")
    @Digits(integer = 10, fraction = 2)
    BigDecimal confirmedQty,

    @NotNull
    @DecimalMin("0.00")
    @Digits(integer = 10, fraction = 2)
    BigDecimal returnedQty,

    @NotNull
    @DecimalMin("0.00")
    @Digits(integer = 10, fraction = 2)
    BigDecimal notRestockedQty,

    @PastOrPresent
    LocalDateTime actualDeliveredAt,

    @NotBlank
    @Size(max = 2000)
    String remarks,

    @NotNull
    @AssertTrue
    Boolean evidenceVerified

) {
}