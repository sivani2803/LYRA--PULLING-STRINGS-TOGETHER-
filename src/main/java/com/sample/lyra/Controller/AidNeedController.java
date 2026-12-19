package com.sample.lyra.Controller;

import java.util.List;

import com.sample.lyra.dto.AidNeedRequest;
import com.sample.lyra.dto.AidNeedResponse;
import com.sample.lyra.dto.NeedVerificationRequest;
import com.sample.lyra.enums.NeedVerificationStatus;
import com.sample.lyra.service.AidNeedService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/coordinator/needs")
public class AidNeedController {

    private final AidNeedService aidNeedService;

    public AidNeedController(AidNeedService aidNeedService) {
        this.aidNeedService = aidNeedService;
    }

    // Create a new aid need
    @PostMapping
    public ResponseEntity<AidNeedResponse> createNeed(
            @Valid @RequestBody AidNeedRequest request,
            Authentication authentication) {

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(aidNeedService.createNeed(
                        request,
                        authentication.getName()));
    }

    // Retrieve aid needs
    @GetMapping
    public ResponseEntity<List<AidNeedResponse>> getNeeds(
            @RequestParam(required = false)
            NeedVerificationStatus status,

            @RequestParam(required = false)
            Long areaId) {

        return ResponseEntity.ok(
                aidNeedService.getNeeds(status, areaId));
    }

    // Verify, reject or cancel an aid need
    @PatchMapping("/{id}/verification")
    public ResponseEntity<AidNeedResponse> verifyNeed(
            @PathVariable Long id,
            @Valid @RequestBody NeedVerificationRequest request,
            Authentication authentication) {

        return ResponseEntity.ok(
                aidNeedService.verifyNeed(
                        id,
                        request,
                        authentication.getName()));
    }
}