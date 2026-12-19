package com.sample.lyra.dto;

import java.time.LocalDateTime;

import com.sample.lyra.enums.Role;

public record AiChatResponse(

        String answer,

        Role role,

        LocalDateTime generatedAt

) {
}