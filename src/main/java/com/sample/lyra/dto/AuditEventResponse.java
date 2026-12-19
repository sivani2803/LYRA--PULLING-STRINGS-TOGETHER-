package com.sample.lyra.dto;

import java.time.LocalDateTime;
import java.util.Map;

public record AuditEventResponse(

    Long id,
    Long actorId,
    String entityType,
    Long entityId,
    String action,
    Map<String, Object> details,
    LocalDateTime createdAt

) {
}