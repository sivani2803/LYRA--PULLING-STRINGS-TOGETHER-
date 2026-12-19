package com.sample.lyra.Controller;

import com.sample.lyra.dto.DeliveryReviewRequest;
import com.sample.lyra.dto.DeliveryReviewResponse;
import com.sample.lyra.service.DeliveryReviewService;

import jakarta.validation.Valid;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/coordinator/dispatches")
public class DeliveryReviewController {

    private final DeliveryReviewService deliveryReviewService;

    public DeliveryReviewController(
            DeliveryReviewService deliveryReviewService) {

        this.deliveryReviewService = deliveryReviewService;
    }

    @PostMapping("/{id}/confirm-delivery")
    public ResponseEntity<DeliveryReviewResponse> reviewDelivery(
            @PathVariable("id") Long id,
            @Valid @RequestBody DeliveryReviewRequest request,
            Authentication authentication) {

        return ResponseEntity.ok(
                deliveryReviewService.reviewDelivery(
                        id,
                        request,
                        authentication.getName()));
    }
}