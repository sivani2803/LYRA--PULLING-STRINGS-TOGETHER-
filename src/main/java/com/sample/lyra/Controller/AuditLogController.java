package com.sample.lyra.Controller;

import com.sample.lyra.service.AuditLogService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin/audit-events")
public class AuditLogController {

    private final AuditLogService auditLogService;

    public AuditLogController(
            AuditLogService auditLogService) {

        this.auditLogService = auditLogService;
    }

    @GetMapping
    public ResponseEntity<AuditLogService.AuditPage>
            getAuditEvents(
                    @RequestParam(required = false)
                    String entityType,

                    @RequestParam(required = false)
                    Long entityId,

                    @RequestParam(defaultValue = "0")
                    int page,

                    @RequestParam(defaultValue = "20")
                    int size) {

        return ResponseEntity.ok(
                auditLogService.getAuditEvents(
                        entityType,
                        entityId,
                        page,
                        size));
    }
}