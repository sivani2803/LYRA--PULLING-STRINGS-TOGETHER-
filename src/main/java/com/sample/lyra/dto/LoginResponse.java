package com.sample.lyra.dto;

import java.time.LocalDateTime;

import com.sample.lyra.enums.Role;
import com.sample.lyra.enums.AccountStatus;

public record LoginResponse(

        String accessToken,

        String tokenType,

        long expiresIn,

        Long userId,

        String name,

        Role role,

        AccountStatus status,

        LocalDateTime createdAt

) {
}