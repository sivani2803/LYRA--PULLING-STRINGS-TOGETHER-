package com.sample.lyra.Controller;

import com.sample.lyra.dto.AckCodeResponse;
import com.sample.lyra.dto.AckVerificationResponse;
import com.sample.lyra.dto.DeliveryConfirmationRequest;

import com.sample.lyra.service.AcknowledgementService;

import jakarta.validation.Valid;

import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import com.sample.lyra.enums.DispatchStatus;

@RestController
@RequestMapping("/api")
public class AcknowledgementController {

    private final AcknowledgementService acknowledgementService;

    public AcknowledgementController(
            AcknowledgementService acknowledgementService) {

        this.acknowledgementService = acknowledgementService;
    }

    // Coordinator generates acknowledgement code
    @PostMapping("/coordinator/dispatches/{id}/ack-code")
    public ResponseEntity<AckCodeResponse> generateCode(
            @PathVariable("id") Long id,
            Authentication authentication) {

        AckCodeResponse response =
                acknowledgementService.generateCode(
                        id,
                        authentication.getName());

        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .body(response);
    }

    // Volunteer confirms delivery
    @PostMapping("/volunteer/dispatches/{id}/confirm-delivery")
    public ResponseEntity<AckVerificationResponse> confirmDelivery(
            @PathVariable("id") Long id,
            @Valid @RequestBody
            DeliveryConfirmationRequest request,
            Authentication authentication) {

        AckVerificationResponse response =
                acknowledgementService.verifyCode(
                        id,
                        request,
                        authentication.getName());

        if (response.confirmed()) {

            return ResponseEntity.ok(response);
        }

        if (response.dispatchStatus()
                == DispatchStatus.UNDER_REVIEW) {

            return ResponseEntity
                    .status(HttpStatus.CONFLICT)
                    .body(response);
        }

        return ResponseEntity
                .badRequest()
                .body(response);
    }
}