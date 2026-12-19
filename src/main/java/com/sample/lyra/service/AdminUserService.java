package com.sample.lyra.service;

import java.util.List;
import java.util.Map;

import com.sample.lyra.dto.AdminUserResponse;
import com.sample.lyra.dto.UpdateUserStatusRequest;

import com.sample.lyra.entity.User;
import com.sample.lyra.entity.Notification;
import com.sample.lyra.entity.AuditEvent;

import com.sample.lyra.enums.Role;
import com.sample.lyra.enums.AccountStatus;

import com.sample.lyra.repository.UserRepository;
import com.sample.lyra.repository.NotificationRepository;
import com.sample.lyra.repository.AuditEventRepository;

import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@PreAuthorize("hasRole('ADMIN')")
public class AdminUserService {

    private final UserRepository userRepository;

    private final NotificationRepository notificationRepository;

    private final AuditEventRepository auditEventRepository;

    public AdminUserService(
            UserRepository userRepository,
            NotificationRepository notificationRepository,
            AuditEventRepository auditEventRepository) {

        this.userRepository = userRepository;
        this.notificationRepository = notificationRepository;
        this.auditEventRepository = auditEventRepository;
    }

    // 1. View registered users

    @Transactional(readOnly = true)
    public List<AdminUserResponse> getUsers(
            AccountStatus status) {

        return userRepository.findAll()
                .stream()
                .filter(user -> status == null ||
                        user.getAccountStatus() == status)
                .map(this::mapToResponse)
                .toList();
    }

    // 2. Update account status

    @Transactional
    public AdminUserResponse updateStatus(
            Long id,
            UpdateUserStatusRequest request,
            String adminEmail) {

        User admin = userRepository
                .findByEmailIgnoreCase(adminEmail)
                .orElseThrow(() ->
                    new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED,
                        "Administrator not found"
                    )
                );

        if (admin.getRole() != Role.ADMIN ||
            admin.getAccountStatus() != AccountStatus.ACTIVE) {

            throw new ResponseStatusException(
                HttpStatus.FORBIDDEN,
                "Administrator access required"
            );
        }

        User user = userRepository
                .findByIdForUpdate(id)
                .orElseThrow(() ->
                    new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "User not found"
                    )
                );

        // Only coordinator and volunteer accounts

        if (user.getRole() != Role.COORDINATOR &&
            user.getRole() != Role.VOLUNTEER) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Account cannot be managed through this API"
            );
        }

        AccountStatus oldStatus = user.getAccountStatus();

        AccountStatus newStatus = request.status();

        if (oldStatus == newStatus) {

            return mapToResponse(user);
        }

        // Validate account status transition

        if (!isValidTransition(oldStatus, newStatus)) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Invalid account status transition"
            );
        }

        String reason = request.reason() == null
                ? ""
                : request.reason().trim();

        if ((newStatus == AccountStatus.REJECTED ||
             newStatus == AccountStatus.SUSPENDED) &&
             reason.isBlank()) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Reason is required"
            );
        }

        // Update user

        user.setAccountStatus(newStatus);

        userRepository.save(user);

        // Generate notification

        Notification notification = new Notification();

        notification.setUser(user);

        notification.setNotificationType(
                "ACCOUNT_STATUS_UPDATED"
        );

        notification.setMessage(
                "Your account status has changed to "
                + newStatus.name()
        );

        notificationRepository.save(notification);

        // Record administrator action

        AuditEvent auditEvent = new AuditEvent();

        auditEvent.setActor(admin);

        auditEvent.setEntityType("USER");

        auditEvent.setEntityId(user.getId());

        auditEvent.setAction("ACCOUNT_STATUS_UPDATED");

        auditEvent.setDetails(Map.of(
                "previousStatus", oldStatus.name(),
                "newStatus", newStatus.name(),
                "reason", reason
        ));

        auditEventRepository.save(auditEvent);

        return mapToResponse(user);
    }

    // 3. Valid account status transitions

    private boolean isValidTransition(
            AccountStatus oldStatus,
            AccountStatus newStatus) {

        return switch (oldStatus) {

            case PENDING ->
                newStatus == AccountStatus.ACTIVE ||
                newStatus == AccountStatus.REJECTED;

            case ACTIVE ->
                newStatus == AccountStatus.SUSPENDED;

            case SUSPENDED ->
                newStatus == AccountStatus.ACTIVE;

            case REJECTED -> false;
        };
    }

    // 4. Convert entity to DTO

    private AdminUserResponse mapToResponse(User user) {

        return new AdminUserResponse(

            user.getId(),
            user.getName(),
            user.getEmail(),
            user.getPhone(),
            user.getRole(),
            user.getAccountStatus(),
            user.getCreatedAt()
        );
    }
}