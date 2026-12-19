package com.sample.lyra.Controller;

import com.sample.lyra.dto.DashboardResponse;
import com.sample.lyra.dto.AidFulfilmentResponse;

import com.sample.lyra.enums.Role;

import com.sample.lyra.service.DashboardService;
import com.sample.lyra.service.AidFulfilmentService;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
public class DashboardController {

    private final DashboardService dashboardService;

    private final AidFulfilmentService fulfilmentService;

    public DashboardController(
            DashboardService dashboardService,
            AidFulfilmentService fulfilmentService) {

        this.dashboardService = dashboardService;
        this.fulfilmentService = fulfilmentService;
    }

    // Admin dashboard
    @GetMapping("/admin/dashboard")
    public ResponseEntity<DashboardResponse> adminDashboard(
            Authentication authentication) {

        return ResponseEntity.ok(
                dashboardService.getDashboard(
                        Role.ADMIN,
                        authentication.getName()));
    }

    // Coordinator dashboard
    @GetMapping("/coordinator/dashboard")
    public ResponseEntity<DashboardResponse> coordinatorDashboard(
            Authentication authentication) {

        return ResponseEntity.ok(
                dashboardService.getDashboard(
                        Role.COORDINATOR,
                        authentication.getName()));
    }

    // Partner dashboard
    @GetMapping("/partner/dashboard")
    public ResponseEntity<DashboardResponse> partnerDashboard(
            Authentication authentication) {

        return ResponseEntity.ok(
                dashboardService.getDashboard(
                        Role.PARTNER,
                        authentication.getName()));
    }

    // Volunteer dashboard
    @GetMapping("/volunteer/dashboard")
    public ResponseEntity<DashboardResponse> volunteerDashboard(
            Authentication authentication) {

        return ResponseEntity.ok(
                dashboardService.getDashboard(
                        Role.VOLUNTEER,
                        authentication.getName()));
    }

    // Aid fulfilment details
    @GetMapping({
        "/coordinator/needs/{id}/fulfilment",
        "/admin/needs/{id}/fulfilment"
    })
    public ResponseEntity<AidFulfilmentResponse> getFulfilment(
            @PathVariable("id") Long id) {

        return ResponseEntity.ok(
                fulfilmentService.getFulfilment(id));
    }
}