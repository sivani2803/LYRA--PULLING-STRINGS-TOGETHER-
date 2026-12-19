package com.sample.lyra.Controller;

import java.util.List;

import com.sample.lyra.dto.ResourceOfferRequest;
import com.sample.lyra.dto.ResourceOfferResponse;

import com.sample.lyra.service.ResourceOfferService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/partner/offers")
public class ResourceOfferController {

    private final ResourceOfferService offerService;

    public ResourceOfferController(
            ResourceOfferService offerService) {

        this.offerService = offerService;
    }

    // Create resource offer

    @PostMapping
    public ResponseEntity<ResourceOfferResponse> createOffer(

            @Valid @RequestBody ResourceOfferRequest request,

            Authentication authentication) {

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(

                    offerService.createOffer(
                        request,
                        authentication.getName()
                    )
                );
    }

    // View own resource offers

    @GetMapping
    public ResponseEntity<List<ResourceOfferResponse>>
            getMyOffers(Authentication authentication) {

        return ResponseEntity.ok(

            offerService.getMyOffers(
                authentication.getName()
            )
        );
    }
}