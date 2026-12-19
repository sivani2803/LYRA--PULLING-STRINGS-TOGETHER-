package com.sample.lyra.service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

import com.sample.lyra.dto.PartnerResponse;
import com.sample.lyra.dto.PartnerVerificationRequest;

import com.sample.lyra.entity.PartnerOrganization;
import com.sample.lyra.entity.User;
import com.sample.lyra.entity.Notification;
import com.sample.lyra.entity.AuditEvent;

import com.sample.lyra.enums.Role;
import com.sample.lyra.enums.AccountStatus;
import com.sample.lyra.enums.PartnerVerificationStatus;

import com.sample.lyra.repository.PartnerOrganizationRepository;
import com.sample.lyra.repository.UserRepository;
import com.sample.lyra.repository.NotificationRepository;
import com.sample.lyra.repository.AuditEventRepository;

import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class PartnerManagementService {

    private final PartnerOrganizationRepository partnerRepository;

    private final UserRepository userRepository;

    private final NotificationRepository notificationRepository;

    private final AuditEventRepository auditEventRepository;

    public PartnerManagementService(

            PartnerOrganizationRepository partnerRepository,
            UserRepository userRepository,
            NotificationRepository notificationRepository,
            AuditEventRepository auditEventRepository) {

        this.partnerRepository = partnerRepository;
        this.userRepository = userRepository;
        this.notificationRepository = notificationRepository;
        this.auditEventRepository = auditEventRepository;
    }

    // 1. Admin: View all partner organizations

    @PreAuthorize("hasRole('ADMIN')")
    @Transactional(readOnly = true)
    public List<PartnerResponse> getPartners(
            PartnerVerificationStatus status) {

        List<PartnerOrganization> partners;

        if (status == null) {

            partners = partnerRepository.findAll();

        } else {

            partners = partnerRepository
                    .findByVerificationStatus(status);
        }

        return partners.stream()
                .map(this::mapToResponse)
                .toList();
    }

    // 2. Admin: Update partner verification status

    @PreAuthorize("hasRole('ADMIN')")
    @Transactional
    public PartnerResponse updateVerification(

            Long partnerId,
            PartnerVerificationRequest request,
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

        PartnerOrganization partner = partnerRepository
                .findByIdForUpdate(partnerId)
                .orElseThrow(() ->
                    new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Partner organization not found"
                    )
                );

        PartnerVerificationStatus oldStatus =
                partner.getVerificationStatus();

        PartnerVerificationStatus newStatus =
                request.status();

        // Avoid duplicate status updates

        if (oldStatus == newStatus) {

            return mapToResponse(partner);
        }

        // Validate status transition

        if (!isValidTransition(oldStatus, newStatus)) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Invalid verification status transition"
            );
        }

        String reason = request.reason() == null
                ? ""
                : request.reason().trim();

        if ((newStatus == PartnerVerificationStatus.REJECTED ||
             newStatus == PartnerVerificationStatus.SUSPENDED)
             && reason.isBlank()) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Reason is required"
            );
        }

        // Update verification status

        partner.setVerificationStatus(newStatus);

        partner.setVerifiedBy(admin);

        partner.setVerifiedAt(LocalDateTime.now());

        partnerRepository.save(partner);

        // Notify all representatives of this partner

        List<User> representatives =
                userRepository.findByPartnerOrganization_Id(
                    partnerId
                );

        for (User representative : representatives) {

            Notification notification = new Notification();

            notification.setUser(representative);

            notification.setNotificationType(
                "PARTNER_VERIFICATION_UPDATED"
            );

            notification.setMessage(
                "Your organization verification status is now "
                + newStatus.name()
            );

            notificationRepository.save(notification);
        }

        // Record audit event

        AuditEvent auditEvent = new AuditEvent();

        auditEvent.setActor(admin);

        auditEvent.setEntityType("PARTNER_ORGANIZATION");

        auditEvent.setEntityId(partnerId);

        auditEvent.setAction(
                "PARTNER_VERIFICATION_UPDATED"
        );

        auditEvent.setDetails(Map.of(
                "previousStatus", oldStatus.name(),
                "newStatus", newStatus.name(),
                "reason", reason
        ));

        auditEventRepository.save(auditEvent);

        return mapToResponse(partner);
    }

    // 3. Partner: View own organization profile

    @PreAuthorize("hasRole('PARTNER')")
    @Transactional(readOnly = true)
    public PartnerResponse getPartnerProfile(String email) {

        User user = userRepository
                .findByEmailIgnoreCase(email)
                .orElseThrow(() ->
                    new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED,
                        "User not found"
                    )
                );

        if (user.getRole() != Role.PARTNER ||
            user.getAccountStatus() != AccountStatus.ACTIVE ||
            user.getPartnerOrganization() == null) {

            throw new ResponseStatusException(
                HttpStatus.FORBIDDEN,
                "Partner access required"
            );
        }

        return mapToResponse(
                user.getPartnerOrganization()
        );
    }

    // 4. Valid status transitions

    private boolean isValidTransition(

            PartnerVerificationStatus oldStatus,
            PartnerVerificationStatus newStatus) {

        return switch (oldStatus) {

            case PENDING ->
                newStatus == PartnerVerificationStatus.VERIFIED ||
                newStatus == PartnerVerificationStatus.REJECTED;

            case VERIFIED ->
                newStatus == PartnerVerificationStatus.SUSPENDED;

            case SUSPENDED ->
                newStatus == PartnerVerificationStatus.VERIFIED;

            case REJECTED -> false;
        };
    }

    // 5. Map entity to response DTO

    private PartnerResponse mapToResponse(
            PartnerOrganization partner) {

        return new PartnerResponse(

            partner.getId(),

            partner.getOrganizationName(),

            partner.getOrganizationType(),

            partner.getRegistrationNumber(),

            partner.getContactEmail(),

            partner.getContactPhone(),

            partner.getServiceArea().getId(),

            partner.getServiceArea().getAreaName(),

            partner.getVerificationStatus(),

            partner.getVerifiedAt(),

            partner.getCreatedAt()
        );
    }
}