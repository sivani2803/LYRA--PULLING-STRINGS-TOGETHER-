package com.sample.lyra.dto;

import com.sample.lyra.enums.Role;
import com.sample.lyra.enums.AccountStatus;
import com.sample.lyra.enums.PartnerVerificationStatus;

public record PartnerRegisterResponse(

    Long userId,
    Long partnerId,
    String organizationName,
    String email,
    Role role,
    AccountStatus accountStatus,
    PartnerVerificationStatus verificationStatus,
    String message

) {
}
