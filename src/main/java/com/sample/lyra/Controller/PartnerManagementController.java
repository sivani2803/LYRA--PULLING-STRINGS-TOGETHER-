package com.sample.lyra.Controller;

import java.util.List;

import com.sample.lyra.dto.PartnerResponse;
import com.sample.lyra.dto.PartnerVerificationRequest;

import com.sample.lyra.enums.PartnerVerificationStatus;

import com.sample.lyra.service.PartnerManagementService;

import jakarta.validation.Valid;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
public class PartnerManagementController {

    private final PartnerManagementService
            partnerManagementService;

    public PartnerManagementController(
            PartnerManagementService
                partnerManagementService) {

        this.partnerManagementService =
                partnerManagementService;
    }

    // Admin: List partners

    @GetMapping("/admin/partners")
    public ResponseEntity<List<PartnerResponse>> getPartners(

        @RequestParam(
            name = "status",
            required = false
        ) PartnerVerificationStatus status) {

        return ResponseEntity.ok(

            partnerManagementService.getPartners(status)
        );
    }

    // Admin: Verify, reject or suspend partner

    @PatchMapping("/admin/partners/{id}/verification")
    public ResponseEntity<PartnerResponse> updateVerification(

            @PathVariable("id") Long id,

            @Valid @RequestBody
            PartnerVerificationRequest request,

            Authentication authentication) {

        return ResponseEntity.ok(

            partnerManagementService.updateVerification(
                id,
                request,
                authentication.getName()
            )
        );
    }

    // Partner: View own organization

    @GetMapping("/partner/profile")
    public ResponseEntity<PartnerResponse> getProfile(
            Authentication authentication) {

        return ResponseEntity.ok(

            partnerManagementService.getPartnerProfile(
                authentication.getName()
            )
        );
    }
}