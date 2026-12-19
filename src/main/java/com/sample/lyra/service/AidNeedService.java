package com.sample.lyra.service;

import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Map;
import java.util.Comparator;

import com.sample.lyra.dto.AidNeedRequest;
import com.sample.lyra.dto.AidNeedResponse;
import com.sample.lyra.dto.NeedVerificationRequest;

import com.sample.lyra.entity.AidNeed;
import com.sample.lyra.entity.User;
import com.sample.lyra.entity.ResourceCategory;
import com.sample.lyra.entity.ServiceArea;
import com.sample.lyra.entity.AuditEvent;
import com.sample.lyra.entity.Notification;

import com.sample.lyra.enums.Role;
import com.sample.lyra.enums.AccountStatus;
import com.sample.lyra.enums.Urgency;
import com.sample.lyra.enums.NeedVerificationStatus;

import com.sample.lyra.repository.AidNeedRepository;
import com.sample.lyra.repository.UserRepository;
import com.sample.lyra.repository.ResourceCategoryRepository;
import com.sample.lyra.repository.ServiceAreaRepository;
import com.sample.lyra.repository.AuditEventRepository;
import com.sample.lyra.repository.NotificationRepository;

import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
@Service
@PreAuthorize("hasRole('COORDINATOR')")
public class AidNeedService {

    private final AidNeedRepository aidNeedRepository;

    private final ResourceCategoryRepository categoryRepository;

    private final ServiceAreaRepository serviceAreaRepository;

    private final UserRepository userRepository;

    private final AuditEventRepository auditEventRepository;

    private final NotificationRepository notificationRepository;

    public AidNeedService(

            AidNeedRepository aidNeedRepository,
            ResourceCategoryRepository categoryRepository,
            ServiceAreaRepository serviceAreaRepository,
            UserRepository userRepository,
            AuditEventRepository auditEventRepository,
            NotificationRepository notificationRepository) {

        this.aidNeedRepository = aidNeedRepository;
        this.categoryRepository = categoryRepository;
        this.serviceAreaRepository = serviceAreaRepository;
        this.userRepository = userRepository;
        this.auditEventRepository = auditEventRepository;
        this.notificationRepository = notificationRepository;
    }

    // 1. CREATE AID NEED

    @Transactional
    public AidNeedResponse createNeed(

            AidNeedRequest request,

            String email) {

        User coordinator = getCoordinator(email);

        ResourceCategory category = categoryRepository

                .findById(request.categoryId())

                .orElseThrow(() ->
                    new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Resource category not found"
                    )
                );

        ServiceArea area = serviceAreaRepository

                .findById(request.areaId())

                .orElseThrow(() ->
                    new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Service area not found"
                    )
                );

        LocalDateTime validUntil =
                request.validUntil()
                    .truncatedTo(ChronoUnit.SECONDS);

        if (!validUntil.isAfter(LocalDateTime.now())) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Validity deadline must be in the future"
            );
        }

        // Create aid need

        AidNeed need = new AidNeed();

        need.setCategory(category);

        need.setArea(area);

        need.setCreatedBy(coordinator);

        need.setDescription(request.description().trim());

        need.setRequestedQty(request.requestedQty());

        need.setGroupSizeBand(request.groupSizeBand());

        need.setUrgency(request.urgency());

        need.setValidUntil(validUntil);

        need.setVerificationStatus(
                NeedVerificationStatus.SUBMITTED
        );

        AidNeed savedNeed =
                aidNeedRepository.saveAndFlush(need);

        // Record audit event

        saveAuditEvent(

            coordinator,

            savedNeed,

            "AID_NEED_CREATED",

            Map.of(
                "categoryId", category.getId(),
                "areaId", area.getId(),
                "requestedQty", need.getRequestedQty(),
                "urgency", need.getUrgency().name()
            )
        );

        return mapToResponse(savedNeed);
    }

    // 2. VIEW AID NEEDS

    @Transactional(readOnly = true)
    public List<AidNeedResponse> getNeeds(

            NeedVerificationStatus status,

            Long areaId) {

        return aidNeedRepository.findAll()

                .stream()

                .filter(need -> status == null ||

                    getEffectiveStatus(need) == status)

                .filter(need -> areaId == null ||

                    need.getArea().getId().equals(areaId))

                .sorted(

                    Comparator.comparingInt(
                        (AidNeed need) ->
                            urgencyPriority(need.getUrgency())
                    )

                    .reversed()

                    .thenComparing(AidNeed::getCreatedAt)
                )

                .map(this::mapToResponse)

                .toList();
    }

    // 3. VERIFY, REJECT OR CANCEL SUBMITTED AID NEED

    @Transactional
    public AidNeedResponse verifyNeed(

            Long needId,

            NeedVerificationRequest request,

            String email) {

        User coordinator = getCoordinator(email);

        AidNeed need = aidNeedRepository

                .findByIdForUpdate(needId)

                .orElseThrow(() ->
                    new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Aid need not found"
                    )
                );

        NeedVerificationStatus oldStatus =
                need.getVerificationStatus();

        NeedVerificationStatus newStatus =
                request.status();

        // Expired needs cannot be verified

        if (getEffectiveStatus(need)
                == NeedVerificationStatus.EXPIRED) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Aid need has expired"
            );
        }

        // Avoid duplicate status updates

        if (oldStatus == newStatus) {

            return mapToResponse(need);
        }

        // Only submitted needs may be reviewed here

        if (oldStatus != NeedVerificationStatus.SUBMITTED) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Only submitted needs can be reviewed"
            );
        }

        // Validate requested status

        if (newStatus != NeedVerificationStatus.VERIFIED &&

            newStatus != NeedVerificationStatus.REJECTED &&

            newStatus != NeedVerificationStatus.CANCELLED) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid verification decision"
            );
        }

        // Only the creator can cancel the submitted need

        if (newStatus == NeedVerificationStatus.CANCELLED &&

            !need.getCreatedBy().getId()
                .equals(coordinator.getId())) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Only the creator can cancel this request"
            );
        }

        String reason = request.reason() == null

                ? ""

                : request.reason().trim();

        if ((newStatus == NeedVerificationStatus.REJECTED ||

             newStatus == NeedVerificationStatus.CANCELLED) &&

             reason.isBlank()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Reason is required"
            );
        }

        // Update status

        need.setVerificationStatus(newStatus);

        if (newStatus != NeedVerificationStatus.CANCELLED) {

            need.setVerifiedBy(coordinator);

            need.setVerifiedAt(LocalDateTime.now());
        }

        AidNeed savedNeed =
                aidNeedRepository.saveAndFlush(need);

        // Send notification

        Notification notification = new Notification();

        notification.setUser(need.getCreatedBy());

        notification.setNotificationType(
                "AID_NEED_STATUS_UPDATED"
        );

        notification.setMessage(

            "Aid need #" + need.getId()

            + " is now " + newStatus.name()
        );

        notificationRepository.save(notification);

        // Record audit event

        saveAuditEvent(

            coordinator,

            savedNeed,

            "AID_NEED_STATUS_UPDATED",

            Map.of(
                "previousStatus", oldStatus.name(),
                "newStatus", newStatus.name(),
                "reason", reason
            )
        );

        return mapToResponse(savedNeed);
    }

    // 4. VALIDATE COORDINATOR ACCOUNT

    private User getCoordinator(String email) {

        User user = userRepository

                .findByEmailIgnoreCase(email)

                .orElseThrow(() ->
                    new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED,
                        "User not found"
                    )
                );

        if (user.getRole() != Role.COORDINATOR ||

            user.getAccountStatus() != AccountStatus.ACTIVE) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Coordinator access required"
            );
        }

        return user;
    }

    // 5. CALCULATE EFFECTIVE STATUS

    private NeedVerificationStatus getEffectiveStatus(
            AidNeed need) {

        NeedVerificationStatus status =
                need.getVerificationStatus();

        if ((status == NeedVerificationStatus.SUBMITTED ||

             status == NeedVerificationStatus.VERIFIED) &&

            !need.getValidUntil().isAfter(
                    LocalDateTime.now())) {

            return NeedVerificationStatus.EXPIRED;
        }

        return status;
    }

    // 6. URGENCY PRIORITY

    private int urgencyPriority(Urgency urgency) {

        return switch (urgency) {

            case LOW -> 1;

            case MEDIUM -> 2;

            case HIGH -> 3;

            case CRITICAL -> 4;
        };
    }

    // 7. RECORD AUDIT EVENT

    private void saveAuditEvent(

            User actor,

            AidNeed need,

            String action,

            Map<String, Object> details) {

        AuditEvent event = new AuditEvent();

        event.setActor(actor);

        event.setEntityType("AID_NEED");

        event.setEntityId(need.getId());

        event.setAction(action);

        event.setDetails(details);

        auditEventRepository.save(event);
    }

    // 8. MAP ENTITY TO DTO

    private AidNeedResponse mapToResponse(
            AidNeed need) {

        return new AidNeedResponse(

            need.getId(),

            need.getCategory().getId(),

            need.getCategory().getCategoryName(),

            need.getCategory().getUnit(),

            need.getArea().getId(),

            need.getArea().getAreaName(),

            need.getCreatedBy().getId(),

            need.getDescription(),

            need.getRequestedQty(),

            need.getGroupSizeBand(),

            need.getUrgency(),

            getEffectiveStatus(need),

            need.getVerifiedBy() == null

                ? null

                : need.getVerifiedBy().getId(),

            need.getVerifiedAt(),

            need.getValidUntil(),

            need.getCreatedAt()
        );
    }
}