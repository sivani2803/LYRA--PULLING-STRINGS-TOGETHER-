package com.sample.lyra.dto;

import com.sample.lyra.enums.DispatchStatus;

public record AckVerificationResponse(

    boolean confirmed,
    DispatchStatus dispatchStatus,
    int attemptsRemaining,
    String message,
    DeliveryProofResponse proof

) {
}