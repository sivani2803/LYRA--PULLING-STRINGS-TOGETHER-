package com.sample.lyra.dto;

import java.time.LocalDateTime;
import com.sample.lyra.enums.PartnerVerificationStatus;

public record PartnerResponse(

    Long id,
    String organizationName,
    String organizationType,
    String registrationNumber,
    String contactEmail,
    String contactPhone,
    Long serviceAreaId,
    String serviceAreaName,
    PartnerVerificationStatus verificationStatus,
    LocalDateTime verifiedAt,
    LocalDateTime createdAt

) {
}