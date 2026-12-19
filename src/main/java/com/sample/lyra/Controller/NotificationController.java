package com.sample.lyra.Controller;

import java.util.Map;

import com.sample.lyra.dto.NotificationResponse;
import com.sample.lyra.dto.NotificationPageResponse;
import com.sample.lyra.service.NotificationService;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    private final NotificationService notificationService;

    public NotificationController(
            NotificationService notificationService) {

        this.notificationService = notificationService;
    }

    @GetMapping
    public ResponseEntity<NotificationPageResponse>
            getNotifications(
                    @RequestParam(defaultValue = "false")
                    boolean unreadOnly,

                    @RequestParam(defaultValue = "0")
                    int page,

                    @RequestParam(defaultValue = "20")
                    int size,

                    Authentication authentication) {

        return ResponseEntity.ok(
                notificationService.getNotifications(
                        authentication.getName(),
                        unreadOnly,
                        page,
                        size));
    }

    @GetMapping("/unread-count")
    public ResponseEntity<Map<String, Long>> getUnreadCount(
            Authentication authentication) {

        return ResponseEntity.ok(Map.of(
                "unreadCount",
                notificationService.getUnreadCount(
                        authentication.getName())
        ));
    }

    @PatchMapping("/{id}/read")
    public ResponseEntity<NotificationResponse> markRead(
            @PathVariable("id") Long id,
            Authentication authentication) {

        return ResponseEntity.ok(
                notificationService.markRead(
                        id,
                        authentication.getName()));
    }

    @PatchMapping("/read-all")
    public ResponseEntity<Map<String, Integer>> markAllRead(
            Authentication authentication) {

        return ResponseEntity.ok(Map.of(
                "updatedCount",
                notificationService.markAllRead(
                        authentication.getName())
        ));
    }
}