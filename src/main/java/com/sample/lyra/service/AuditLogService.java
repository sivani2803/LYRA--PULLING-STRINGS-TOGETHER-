package com.sample.lyra.service;

import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.HashMap;
import java.util.Locale;

import com.sample.lyra.dto.AuditEventResponse;
import com.sample.lyra.entity.AuditEvent;
import com.sample.lyra.repository.AuditEventRepository;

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
@PreAuthorize("hasRole('ADMIN')")
public class AuditLogService {

    private final AuditEventRepository auditEventRepository;

    // Allowed business details
    private static final Set<String> ALLOWED_DETAILS = Set.of(
            "needId",
            "offerId",
            "allocationId",
            "partnerId",
            "volunteerId",
            "oldVolunteerId",
            "newVolunteerId",
            "candidateNeedId",
            "canonicalNeedId",
            "decision",
            "previousStatus",
            "newStatus",
            "allocatedQty",
            "availableQty",
            "confirmedQty",
            "returnedQty",
            "notRestockedQty",
            "proofId",
            "failedAttempts",
            "plannedAt",
            "deliverBy"
    );

    public AuditLogService(
            AuditEventRepository auditEventRepository) {

        this.auditEventRepository = auditEventRepository;
    }

    @Transactional(readOnly = true)
    public AuditPage getAuditEvents(
            String entityType,
            Long entityId,
            int page,
            int size) {

        if (page < 0 || size < 1 || size > 100) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid pagination values");
        }

        if ((entityType == null) != (entityId == null)) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Provide both entityType and entityId");
        }

        Pageable pageable = PageRequest.of(
                page,
                size,
                Sort.by(
                        Sort.Direction.DESC,
                        "createdAt", "id"));

        Page<AuditEvent> events;

        if (entityType != null) {

            events = auditEventRepository
                    .findByEntityTypeAndEntityId(
                            entityType.trim()
                                    .toUpperCase(Locale.ROOT),
                            entityId,
                            pageable);

        } else {

            events = auditEventRepository.findAll(pageable);
        }

        return new AuditPage(
                events.getContent()
                        .stream()
                        .map(this::mapResponse)
                        .toList(),
                events.getNumber(),
                events.getTotalElements(),
                events.getTotalPages()
        );
    }

    private AuditEventResponse mapResponse(AuditEvent event) {

        Map<String, Object> safeDetails = new HashMap<>();

        if (event.getDetails() != null) {

            event.getDetails().forEach((key, value) -> {

                if (ALLOWED_DETAILS.contains(key)
                        && value != null
                        && (value instanceof String
                            || value instanceof Number
                            || value instanceof Boolean)) {

                    safeDetails.put(key, value);
                }
            });
        }

        return new AuditEventResponse(
                event.getId(),
                event.getActor() == null
                        ? null : event.getActor().getId(),
                event.getEntityType(),
                event.getEntityId(),
                event.getAction(),
                safeDetails,
                event.getCreatedAt()
        );
    }

    public record AuditPage(
            List<AuditEventResponse> items,
            int page,
            long totalElements,
            int totalPages
    ) {
    }
}