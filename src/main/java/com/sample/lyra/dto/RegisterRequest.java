package com.sample.lyra.dto;

import com.sample.lyra.enums.Role;
import jakarta.validation.constraints.*;

public record RegisterRequest(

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

    @NotNull
    Role role

) {
}