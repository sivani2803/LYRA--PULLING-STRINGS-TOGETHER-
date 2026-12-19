package com.sample.lyra.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import com.sample.lyra.enums.DispatchStatus;

public record DispatchResponse(

    Long id,
    Long allocationId,
    Long needId,
    Long volunteerId,
    String volunteerName,
    Long assignedById,
    String organizationName,
    String categoryName,
    String areaName,
    BigDecimal allocatedQty,
    String unit,
    String pickupInstructions,
    String deliveryInstructions,
    LocalDateTime plannedAt,
    LocalDateTime deliverBy,
    DispatchStatus status,
    LocalDateTime acceptedAt,
    LocalDateTime pickedUpAt,
    LocalDateTime deliveredAt

) {
}