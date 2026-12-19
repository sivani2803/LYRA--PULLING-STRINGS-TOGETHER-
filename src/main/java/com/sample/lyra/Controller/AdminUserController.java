package com.sample.lyra.Controller;

import java.util.List;

import com.sample.lyra.dto.AdminUserResponse;
import com.sample.lyra.dto.UpdateUserStatusRequest;

import com.sample.lyra.enums.AccountStatus;
import com.sample.lyra.service.AdminUserService;

import jakarta.validation.Valid;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin/users")
public class AdminUserController {

    private final AdminUserService adminUserService;

    public AdminUserController(
            AdminUserService adminUserService) {

        this.adminUserService = adminUserService;
    }

    // View registered users

    @GetMapping
    public ResponseEntity<List<AdminUserResponse>> getUsers(

        @RequestParam(
            name = "status",
            required = false
        ) AccountStatus status) {

        return ResponseEntity.ok(
            adminUserService.getUsers(status)
        );
    }

    // Update user account status

    @PatchMapping("/{id}/status")
    public ResponseEntity<AdminUserResponse> updateStatus(

        @PathVariable("id") Long id,

        @Valid @RequestBody UpdateUserStatusRequest request,

        Authentication authentication) {

        return ResponseEntity.ok(

            adminUserService.updateStatus(
                id,
                request,
                authentication.getName()
            )
        );
    }
}