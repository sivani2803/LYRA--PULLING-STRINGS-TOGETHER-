package com.sample.lyra.Controller;

import com.sample.lyra.dto.CancelAllocationRequest;
import com.sample.lyra.dto.AllocationCancellationResponse;
import com.sample.lyra.service.AllocationCancellationService;

import jakarta.validation.Valid;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;

import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;

@RestController
@RequestMapping("/api/coordinator/allocations")
public class AllocationCancellationController {

    private final AllocationCancellationService cancellationService;

    public AllocationCancellationController(
            AllocationCancellationService cancellationService) {

        this.cancellationService = cancellationService;
    }

    @PatchMapping("/{id}/cancel")
    public ResponseEntity<AllocationCancellationResponse>
            cancelAllocation(
                    @PathVariable("id") Long id,
                    @Valid @RequestBody CancelAllocationRequest request,
                    Authentication authentication) {

        return ResponseEntity.ok(
                cancellationService.cancelAllocation(
                        id,
                        request,
                        authentication.getName()));
    }
}