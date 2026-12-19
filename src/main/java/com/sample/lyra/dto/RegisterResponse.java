package com.sample.lyra.dto;

import com.sample.lyra.enums.Role;
import com.sample.lyra.enums.AccountStatus;

public record RegisterResponse(

    Long userId,
    String name,
    String email,
    Role role,
    AccountStatus accountStatus,
    String message

) {
}