package com.sample.lyra.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import com.sample.lyra.enums.ConfirmationMethod;

public record DeliveryProofResponse(

    Long id,
    Long dispatchId,
    Long allocationId,
    BigDecimal confirmedQty,
    ConfirmationMethod confirmationMethod,
    Long confirmedById,
    LocalDateTime confirmedAt

) {
}