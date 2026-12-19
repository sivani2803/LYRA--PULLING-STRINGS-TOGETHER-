package com.sample.lyra.Controller;

import java.util.List;

import com.sample.lyra.dto.AllocationRequest;
import com.sample.lyra.dto.AllocationResponse;
import com.sample.lyra.service.AllocationService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
public class AllocationController {

    private final AllocationService allocationService;

    public AllocationController(
            AllocationService allocationService) {

        this.allocationService = allocationService;
    }

    // Create allocation
    @PostMapping("/coordinator/needs/{needId}/allocations")
    public ResponseEntity<AllocationResponse> createAllocation(
            @PathVariable Long needId,
            @Valid @RequestBody AllocationRequest request,
            Authentication authentication) {

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(allocationService.createAllocation(
                        needId,
                        request,
                        authentication.getName()));
    }

    // View coordinator allocations
    @GetMapping("/coordinator/allocations")
    public ResponseEntity<List<AllocationResponse>>
            getAllocations(
                    @RequestParam(required = false) Long needId) {

        return ResponseEntity.ok(
                allocationService.getAllocations(needId));
    }

    // View partner-specific allocations
    @GetMapping("/partner/allocations")
    public ResponseEntity<List<AllocationResponse>>
            getPartnerAllocations(
                    Authentication authentication) {

        return ResponseEntity.ok(
                allocationService.getPartnerAllocations(
                        authentication.getName()));
    }
}