package com.sample.lyra.dto;

import java.time.LocalDateTime;
import java.util.Map;

import com.sample.lyra.enums.Role;

public record DashboardResponse(

    Role role,
    LocalDateTime generatedAt,
    Map<String, Long> metrics

) {
}