package com.sample.lyra.Controller;

import java.util.List;

import com.sample.lyra.dto.DispatchAssignmentRequest;
import com.sample.lyra.dto.DispatchResponse;
import com.sample.lyra.dto.VolunteerResponse;
import com.sample.lyra.service.DispatchService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
public class DispatchController {

    private final DispatchService dispatchService;

    public DispatchController(DispatchService dispatchService) {

        this.dispatchService = dispatchService;
    }

    // Get active volunteers
    @GetMapping("/coordinator/volunteers")
    public ResponseEntity<List<VolunteerResponse>> getVolunteers() {

        return ResponseEntity.ok(
                dispatchService.getVolunteers());
    }

    // Assign volunteer
    @PostMapping("/coordinator/dispatches")
    public ResponseEntity<DispatchResponse> assignVolunteer(
            @Valid @RequestBody DispatchAssignmentRequest request,
            Authentication authentication) {

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(dispatchService.assignVolunteer(
                        request,
                        authentication.getName()));
    }

    // Coordinator dispatch list
    @GetMapping("/coordinator/dispatches")
    public ResponseEntity<List<DispatchResponse>> getDispatches() {

        return ResponseEntity.ok(
                dispatchService.getDispatches());
    }

    // Volunteer assigned tasks
    @GetMapping("/volunteer/dispatches")
    public ResponseEntity<List<DispatchResponse>>
            getVolunteerDispatches(
                    Authentication authentication) {

        return ResponseEntity.ok(
                dispatchService.getVolunteerDispatches(
                        authentication.getName()));
    }
}