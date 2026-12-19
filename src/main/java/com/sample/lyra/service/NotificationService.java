package com.sample.lyra.service;

import java.time.LocalDateTime;

import com.sample.lyra.dto.NotificationResponse;
import com.sample.lyra.dto.NotificationPageResponse;

import com.sample.lyra.entity.Notification;
import com.sample.lyra.entity.User;

import com.sample.lyra.enums.AccountStatus;

import com.sample.lyra.repository.NotificationRepository;
import com.sample.lyra.repository.UserRepository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;

import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@PreAuthorize("isAuthenticated()")
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;

    public NotificationService(
            NotificationRepository notificationRepository,
            UserRepository userRepository) {

        this.notificationRepository = notificationRepository;
        this.userRepository = userRepository;
    }

    // Get notifications belonging to logged-in user
    @Transactional(readOnly = true)
    public NotificationPageResponse getNotifications(
            String email,
            boolean unreadOnly,
            int page,
            int size) {

        Long userId = getUserId(email);

        if (page < 0 || size < 1 || size > 100) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid page or size");
        }

        Pageable pageable = PageRequest.of(
                page,
                size,
                Sort.by(
                        Sort.Direction.DESC,
                        "createdAt", "id"));

        Page<Notification> notifications;

        if (unreadOnly) {

            notifications = notificationRepository
                    .findByUser_IdAndReadAtIsNull(
                            userId, pageable);

        } else {

            notifications = notificationRepository
                    .findByUser_Id(userId, pageable);
        }

        long unreadCount = notificationRepository
                .countByUser_IdAndReadAtIsNull(userId);

        return new NotificationPageResponse(
                notifications.getContent()
                        .stream()
                        .map(this::mapResponse)
                        .toList(),
                unreadCount,
                notifications.getNumber(),
                notifications.getSize(),
                notifications.getTotalElements(),
                notifications.getTotalPages()
        );
    }

    // Count unread notifications
    @Transactional(readOnly = true)
    public long getUnreadCount(String email) {

        return notificationRepository
                .countByUser_IdAndReadAtIsNull(
                        getUserId(email));
    }

    // Mark a single notification as read
    @Transactional
    public NotificationResponse markRead(
            Long notificationId,
            String email) {

        Long userId = getUserId(email);

        notificationRepository.markReadByIdAndUserId(
                notificationId,
                userId,
                LocalDateTime.now());

        Notification notification = notificationRepository
                .findByIdAndUser_Id(notificationId, userId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Notification not found"));

        return mapResponse(notification);
    }

    // Mark all notifications as read
    @Transactional
    public int markAllRead(String email) {

        return notificationRepository
                .markAllReadByUserId(
                        getUserId(email),
                        LocalDateTime.now());
    }

    // Retrieve authenticated user ID
    private Long getUserId(String email) {

        User user = userRepository
                .findByEmailIgnoreCase(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED,
                        "User not found"));

        if (user.getAccountStatus() != AccountStatus.ACTIVE) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Account is not active");
        }

        return user.getId();
    }

    // Convert entity to DTO
    private NotificationResponse mapResponse(
            Notification notification) {

        return new NotificationResponse(
                notification.getId(),
                notification.getNotificationType(),
                notification.getMessage(),
                notification.getReadAt() != null,
                notification.getReadAt(),
                notification.getCreatedAt()
        );
    }
}