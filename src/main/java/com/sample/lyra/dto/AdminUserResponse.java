package com.sample.lyra.dto;

import java.time.LocalDateTime;

import com.sample.lyra.enums.Role;
import com.sample.lyra.enums.AccountStatus;

public record AdminUserResponse(

    Long id,
    String name,
    String email,
    String phone,
    Role role,
    AccountStatus accountStatus,
    LocalDateTime createdAt

) {
}