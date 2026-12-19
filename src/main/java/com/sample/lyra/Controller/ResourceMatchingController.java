package com.sample.lyra.Controller;

import com.sample.lyra.dto.NeedMatchingResponse;
import com.sample.lyra.service.ResourceMatchingService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/coordinator/needs")
public class ResourceMatchingController {

    private final ResourceMatchingService resourceMatchingService;

    public ResourceMatchingController(
            ResourceMatchingService resourceMatchingService) {

        this.resourceMatchingService = resourceMatchingService;
    }

    @GetMapping("/{needId}/matches")
    public ResponseEntity<NeedMatchingResponse> getMatches(
            @PathVariable Long needId) {

        return ResponseEntity.ok(
                resourceMatchingService.getMatches(needId));
    }
}