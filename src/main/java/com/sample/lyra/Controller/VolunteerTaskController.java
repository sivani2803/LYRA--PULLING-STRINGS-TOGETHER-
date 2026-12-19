package com.sample.lyra.Controller;

import com.sample.lyra.dto.DispatchStatusUpdateRequest;
import com.sample.lyra.dto.DispatchResponse;
import com.sample.lyra.service.VolunteerTaskService;

import jakarta.validation.Valid;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/volunteer/dispatches")
public class VolunteerTaskController {

    private final VolunteerTaskService volunteerTaskService;

    public VolunteerTaskController(
            VolunteerTaskService volunteerTaskService) {

        this.volunteerTaskService = volunteerTaskService;
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<DispatchResponse> updateStatus(
            @PathVariable("id") Long id,
            @Valid @RequestBody
            DispatchStatusUpdateRequest request,
            Authentication authentication) {

        return ResponseEntity.ok(
                volunteerTaskService.updateStatus(
                        id,
                        request,
                        authentication.getName()));
    }
}