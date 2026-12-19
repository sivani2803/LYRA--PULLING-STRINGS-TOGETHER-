package com.sample.lyra.dto;

import java.time.LocalDateTime;

public record AckCodeResponse(

    Long dispatchId,
    String code,
    LocalDateTime expiresAt

) {
}