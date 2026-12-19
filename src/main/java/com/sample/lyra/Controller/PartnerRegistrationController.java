package com.sample.lyra.Controller;

import com.sample.lyra.dto.PartnerRegisterRequest;
import com.sample.lyra.dto.PartnerRegisterResponse;
import com.sample.lyra.service.PartnerRegistrationService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class PartnerRegistrationController {

    private final PartnerRegistrationService
            partnerRegistrationService;

    public PartnerRegistrationController(
            PartnerRegistrationService
                partnerRegistrationService) {

        this.partnerRegistrationService =
                partnerRegistrationService;
    }

    @PostMapping("/register-partner")
    public ResponseEntity<PartnerRegisterResponse>
            registerPartner(

                @Valid
                @RequestBody
                PartnerRegisterRequest request) {

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(
                    partnerRegistrationService
                        .registerPartner(request)
                );
    }
}
