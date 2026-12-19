package com.sample.lyra.Controller;

import com.sample.lyra.dto.ReassignDispatchRequest;
import com.sample.lyra.dto.CancelDispatchRequest;
import com.sample.lyra.dto.DispatchResponse;

import com.sample.lyra.service.DispatchManagementService;

import jakarta.validation.Valid;

import org.springframework.http.ResponseEntity;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;

import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;

@RestController
@RequestMapping("/api/coordinator/dispatches")
@PreAuthorize("hasRole('COORDINATOR')")
public class DispatchManagementController {

    private final DispatchManagementService managementService;

    public DispatchManagementController(
            DispatchManagementService managementService) {

        this.managementService = managementService;
    }

    // 1. Reassign dispatch to another volunteer

    @PatchMapping("/{id}/reassign")
    public ResponseEntity<DispatchResponse> reassign(

            @PathVariable("id") Long id,

            @Valid @RequestBody ReassignDispatchRequest request,

            Authentication authentication) {

        DispatchResponse response =
                managementService.reassign(

                        id,

                        request,

                        authentication.getName()
                );

        return ResponseEntity.ok(response);
    }

    // 2. Cancel dispatch

    @PatchMapping("/{id}/cancel")
    public ResponseEntity<DispatchResponse> cancel(

            @PathVariable("id") Long id,

            @Valid @RequestBody CancelDispatchRequest request,

            Authentication authentication) {

        DispatchResponse response =
                managementService.cancelDispatch(

                        id,

                        request,

                        authentication.getName()
                );

        return ResponseEntity.ok(response);
    }
}