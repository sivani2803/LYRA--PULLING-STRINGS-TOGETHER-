package com.sample.lyra.service;

import java.util.Map;

import com.sample.lyra.dto.NeedReportRequest;
import com.sample.lyra.dto.NeedReportResponse;
import com.sample.lyra.dto.NeedReportPageResponse;

import com.sample.lyra.entity.User;
import com.sample.lyra.entity.AidNeed;
import com.sample.lyra.entity.NeedReport;
import com.sample.lyra.entity.AuditEvent;

import com.sample.lyra.enums.Role;
import com.sample.lyra.enums.AccountStatus;

import com.sample.lyra.repository.UserRepository;
import com.sample.lyra.repository.AidNeedRepository;
import com.sample.lyra.repository.NeedReportRepository;
import com.sample.lyra.repository.AllocationRepository;
import com.sample.lyra.repository.DispatchTaskRepository;
import com.sample.lyra.repository.NotificationRepository;
import com.sample.lyra.repository.AuditEventRepository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;

import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class NeedReportService {

    private final UserRepository userRepository;

    private final AidNeedRepository aidNeedRepository;

    private final NeedReportRepository needReportRepository;

    private final AllocationRepository allocationRepository;

    private final DispatchTaskRepository dispatchTaskRepository;

    private final NotificationRepository notificationRepository;

    private final AuditEventRepository auditEventRepository;

    public NeedReportService(

            UserRepository userRepository,

            AidNeedRepository aidNeedRepository,

            NeedReportRepository needReportRepository,

            AllocationRepository allocationRepository,

            DispatchTaskRepository dispatchTaskRepository,

            NotificationRepository notificationRepository,

            AuditEventRepository auditEventRepository) {

        this.userRepository = userRepository;

        this.aidNeedRepository = aidNeedRepository;

        this.needReportRepository = needReportRepository;

        this.allocationRepository = allocationRepository;

        this.dispatchTaskRepository = dispatchTaskRepository;

        this.notificationRepository = notificationRepository;

        this.auditEventRepository = auditEventRepository;
    }

    // Submit a report

    @Transactional
    @PreAuthorize("hasAnyRole('COORDINATOR','PARTNER','VOLUNTEER')")
    public NeedReportResponse submitReport(

            Long needId,

            NeedReportRequest request,

            String email) {

        User user = getActiveUser(email);

        checkNeedAccess(user, needId);

        AidNeed need = getNeed(needId);

        String description = request.description().trim();

        if (description.length() < 10) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Report description is too short");
        }

        NeedReport report = new NeedReport();

        report.setNeed(need);

        report.setReportedBy(user);

        report.setDescription(description);

        NeedReport savedReport =
                needReportRepository.saveAndFlush(report);

        // Save audit event

        AuditEvent auditEvent = new AuditEvent();

        auditEvent.setActor(user);

        auditEvent.setEntityType("NEED_REPORT");

        auditEvent.setEntityId(savedReport.getId());

        auditEvent.setAction("NEED_REPORT_SUBMITTED");

        auditEvent.setDetails(
                Map.of("needId", needId)
        );

        auditEventRepository.save(auditEvent);

        // Notify the coordinator responsible for the need

        User coordinator = need.getCreatedBy();

        if (coordinator != null

                && coordinator.getRole() == Role.COORDINATOR

                && coordinator.getAccountStatus()
                        == AccountStatus.ACTIVE

                && !coordinator.getId().equals(user.getId())) {

            notificationRepository.insertReminder(

                    coordinator.getId(),

                    "NEED_REPORT",

                    "A new issue has been reported for aid need #"
                            + needId
                            + ". Please review the submitted report.",

                    "NEED_REPORT:"
                            + savedReport.getId()
                            + ":" + coordinator.getId()
            );
        }

        return mapResponse(savedReport);
    }

    // View authorized reports

    @Transactional(readOnly = true)
    @PreAuthorize("isAuthenticated()")
    public NeedReportPageResponse getReports(

            Long needId,

            String email,

            int page,

            int size) {

        User user = getActiveUser(email);

        checkNeedAccess(user, needId);

        getNeed(needId);

        if (page < 0 || size < 1 || size > 50) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid pagination parameters");
        }

        PageRequest pageable =
                PageRequest.of(page, size);

        Page<NeedReport> reports;

        if (user.getRole() == Role.ADMIN

                || user.getRole() == Role.COORDINATOR) {

            reports = needReportRepository
                    .findByNeed_IdOrderByReportedAtDesc(

                            needId,

                            pageable
                    );

        } else {

            reports = needReportRepository
                    .findByNeed_IdAndReportedBy_IdOrderByReportedAtDesc(

                            needId,

                            user.getId(),

                            pageable
                    );
        }

        return new NeedReportPageResponse(

                reports.getContent()
                        .stream()
                        .map(this::mapResponse)
                        .toList(),

                reports.getNumber(),

                reports.getSize(),

                reports.getTotalElements(),

                reports.getTotalPages()
        );
    }

    // Validate authenticated user

    private User getActiveUser(String email) {

        User user = userRepository
                .findByEmailIgnoreCase(email)

                .orElseThrow(() ->
                        new ResponseStatusException(

                                HttpStatus.UNAUTHORIZED,

                                "User not found"));

        if (user.getAccountStatus()
                != AccountStatus.ACTIVE) {

            throw new ResponseStatusException(

                    HttpStatus.FORBIDDEN,

                    "Account is not active");
        }

        return user;
    }

    // Validate role-specific access

    private void checkNeedAccess(
            User user,
            Long needId) {

        boolean allowed = switch (user.getRole()) {

            case ADMIN, COORDINATOR -> true;

            case PARTNER ->

                    user.getPartnerOrganization() != null

                    && allocationRepository
                            .existsByNeed_IdAndOffer_PartnerOrganization_Id(

                                    needId,

                                    user.getPartnerOrganization().getId()
                            );

            case VOLUNTEER ->

                    dispatchTaskRepository
                            .existsByVolunteer_IdAndAllocation_Need_Id(

                                    user.getId(),

                                    needId
                            );

            default -> false;
        };

        if (!allowed) {

            throw new ResponseStatusException(

                    HttpStatus.NOT_FOUND,

                    "Aid need not found or unavailable");
        }
    }

    // Fetch aid need

    private AidNeed getNeed(Long needId) {

        return aidNeedRepository.findById(needId)

                .orElseThrow(() ->
                        new ResponseStatusException(

                                HttpStatus.NOT_FOUND,

                                "Aid need not found"));
    }

    // Convert entity into DTO

    private NeedReportResponse mapResponse(
            NeedReport report) {

        return new NeedReportResponse(

                report.getId(),

                report.getNeed().getId(),

                report.getReportedBy().getId(),

                report.getDescription(),

                report.getReportedAt()
        );
    }
}