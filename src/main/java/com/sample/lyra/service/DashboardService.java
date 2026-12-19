package com.sample.lyra.service;

import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import com.sample.lyra.dto.DashboardResponse;

import com.sample.lyra.entity.User;
import com.sample.lyra.entity.AidNeed;
import com.sample.lyra.entity.ResourceOffer;
import com.sample.lyra.entity.Allocation;
import com.sample.lyra.entity.DispatchTask;

import com.sample.lyra.enums.Role;
import com.sample.lyra.enums.AccountStatus;
import com.sample.lyra.enums.PartnerVerificationStatus;
import com.sample.lyra.enums.NeedVerificationStatus;
import com.sample.lyra.enums.ResourceOfferStatus;
import com.sample.lyra.enums.AllocationStatus;
import com.sample.lyra.enums.DispatchStatus;

import com.sample.lyra.repository.UserRepository;
import com.sample.lyra.repository.PartnerOrganizationRepository;
import com.sample.lyra.repository.AidNeedRepository;
import com.sample.lyra.repository.ResourceOfferRepository;
import com.sample.lyra.repository.AllocationRepository;
import com.sample.lyra.repository.DispatchTaskRepository;
import com.sample.lyra.repository.NotificationRepository;

import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class DashboardService {

    private final UserRepository userRepository;
    private final PartnerOrganizationRepository partnerRepository;
    private final AidNeedRepository aidNeedRepository;
    private final ResourceOfferRepository resourceOfferRepository;
    private final AllocationRepository allocationRepository;
    private final DispatchTaskRepository dispatchTaskRepository;
    private final NotificationRepository notificationRepository;
    private final NeedQuantityService needQuantityService;

    public DashboardService(
            UserRepository userRepository,
            PartnerOrganizationRepository partnerRepository,
            AidNeedRepository aidNeedRepository,
            ResourceOfferRepository resourceOfferRepository,
            AllocationRepository allocationRepository,
            DispatchTaskRepository dispatchTaskRepository,
            NotificationRepository notificationRepository,
            NeedQuantityService needQuantityService) {

        this.userRepository = userRepository;
        this.partnerRepository = partnerRepository;
        this.aidNeedRepository = aidNeedRepository;
        this.resourceOfferRepository = resourceOfferRepository;
        this.allocationRepository = allocationRepository;
        this.dispatchTaskRepository = dispatchTaskRepository;
        this.notificationRepository = notificationRepository;
        this.needQuantityService = needQuantityService;
    }

    @PreAuthorize("isAuthenticated()")
    @Transactional(readOnly = true)
    public DashboardResponse getDashboard(
            Role expectedRole,
            String email) {

        User user = userRepository
                .findByEmailIgnoreCase(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED,
                        "User not found"));

        if (user.getAccountStatus() != AccountStatus.ACTIVE
                || user.getRole() != expectedRole) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Access denied");
        }

        LocalDateTime now = LocalDateTime.now();

        Map<String, Long> metrics = switch (user.getRole()) {

            case ADMIN -> adminMetrics();

            case COORDINATOR -> coordinatorMetrics(now);

            case PARTNER -> partnerMetrics(user, now);

            case VOLUNTEER -> volunteerMetrics(user, now);
        };

        // Common metric for every role
        metrics.put(
                "unreadNotifications",
                notificationRepository
                        .countByUser_IdAndReadAtIsNull(
                                user.getId()));

        return new DashboardResponse(
                user.getRole(),
                now,
                metrics
        );
    }

    // Administrator dashboard
    private Map<String, Long> adminMetrics() {

        Map<String, Long> metrics = new LinkedHashMap<>();

        metrics.put("totalUsers", userRepository.count());

        long pendingAccounts =
                userRepository.findByRoleAndAccountStatus(
                        Role.COORDINATOR,
                        AccountStatus.PENDING).size()

                + userRepository.findByRoleAndAccountStatus(
                        Role.VOLUNTEER,
                        AccountStatus.PENDING).size();

        metrics.put("pendingAccounts", pendingAccounts);

        metrics.put("activeVolunteers",
                (long) userRepository.findByRoleAndAccountStatus(
                        Role.VOLUNTEER,
                        AccountStatus.ACTIVE).size());

        metrics.put("activeCoordinators",
                (long) userRepository.findByRoleAndAccountStatus(
                        Role.COORDINATOR,
                        AccountStatus.ACTIVE).size());

        metrics.put("pendingPartners",
                (long) partnerRepository.findByVerificationStatus(
                        PartnerVerificationStatus.PENDING).size());

        metrics.put("verifiedPartners",
                (long) partnerRepository.findByVerificationStatus(
                        PartnerVerificationStatus.VERIFIED).size());

        metrics.put("totalAidNeeds", aidNeedRepository.count());

        metrics.put("totalOffers", resourceOfferRepository.count());

        metrics.put("totalAllocations", allocationRepository.count());

        metrics.put("totalDispatches", dispatchTaskRepository.count());

        metrics.put("confirmedDispatches",
                (long) dispatchTaskRepository.findByStatus(
                        DispatchStatus.CONFIRMED).size());

        return metrics;
    }

    // Coordinator dashboard
 // Coordinator dashboard

    private Map<String, Long> coordinatorMetrics(
            LocalDateTime now) {

        Map<String, Long> metrics = new LinkedHashMap<>();

        List<AidNeed> needs = aidNeedRepository.findAll();

        long pending = 0;
        long verified = 0;
        long expired = 0;

        long fullyFulfilled = 0;
        long partiallyFulfilled = 0;
        long unfulfilled = 0;

        for (AidNeed need : needs) {

            NeedVerificationStatus status =
                    need.getVerificationStatus();

            boolean valid = need.getValidUntil() != null
                    && need.getValidUntil().isAfter(now);

            // Pending verification

            if (status == NeedVerificationStatus.SUBMITTED
                    && valid) {

                pending++;
            }

            // Expired aid needs

            if (status == NeedVerificationStatus.EXPIRED

                    || (!valid
                        && (status == NeedVerificationStatus.SUBMITTED
                            || status == NeedVerificationStatus.VERIFIED))) {

                expired++;
            }

            // Verified and previously verified expired needs

            if (status == NeedVerificationStatus.VERIFIED

                    || (status == NeedVerificationStatus.EXPIRED
                        && need.getVerifiedAt() != null)) {

                // Count only currently valid verified needs

                if (valid
                        && status == NeedVerificationStatus.VERIFIED) {

                    verified++;
                }

                NeedQuantityService.QuantitySummary quantities =
                        needQuantityService.calculate(need);

                // Calculate fulfilment status

                if (quantities.confirmedQty().signum() == 0) {

                    unfulfilled++;

                } else if (quantities.confirmedQty()
                        .compareTo(quantities.requestedQty()) >= 0) {

                    fullyFulfilled++;

                } else {

                    partiallyFulfilled++;
                }
            }
        }

        // Aid need metrics

        metrics.put("totalNeeds", (long) needs.size());

        metrics.put("pendingVerification", pending);

        metrics.put("verifiedUnexpiredNeeds", verified);

        metrics.put("expiredNeeds", expired);

        metrics.put("fullyFulfilledNeeds", fullyFulfilled);

        metrics.put("partiallyFulfilledNeeds", partiallyFulfilled);

        metrics.put("unfulfilledNeeds", unfulfilled);

        // Allocation metrics

        metrics.put("reservedAllocations",

                (long) allocationRepository.findByStatus(
                        AllocationStatus.RESERVED).size());

        metrics.put("dispatchedAllocations",

                (long) allocationRepository.findByStatus(
                        AllocationStatus.DISPATCHED).size());

        // Dispatch metrics

        metrics.put("activeDispatches",

                dispatchTaskRepository.findAll()

                        .stream()

                        .filter(task ->

                                task.getStatus()
                                        == DispatchStatus.ASSIGNED

                                || task.getStatus()
                                        == DispatchStatus.ACCEPTED

                                || task.getStatus()
                                        == DispatchStatus.PICKED_UP

                                || task.getStatus()
                                        == DispatchStatus.DELIVERED)

                        .count());

        metrics.put("dispatchesUnderReview",

                (long) dispatchTaskRepository.findByStatus(
                        DispatchStatus.UNDER_REVIEW).size());

        return metrics;
    }

    // Partner dashboard
    private Map<String, Long> partnerMetrics(
            User user,
            LocalDateTime now) {

        Map<String, Long> metrics = new LinkedHashMap<>();

        if (user.getPartnerOrganization() == null) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Partner organization not found");
        }

        Long partnerId =
                user.getPartnerOrganization().getId();

        List<ResourceOffer> offers =
                resourceOfferRepository
                        .findByPartnerOrganization_Id(partnerId);

        List<Allocation> allocations =
                allocationRepository
                        .findByOffer_PartnerOrganization_Id(
                                partnerId);

        metrics.put("totalOffers", (long) offers.size());

        metrics.put("availableOffers",
                offers.stream()
                        .filter(offer -> isAvailable(offer, now))
                        .count());

        metrics.put("expiringSoonOffers",
                offers.stream()
                        .filter(offer -> isAvailable(offer, now))
                        .filter(offer -> offer.getExpiresAt() != null)
                        .filter(offer -> !offer.getExpiresAt()
                                .isAfter(now.plusHours(24)))
                        .count());

        metrics.put("totalAllocations",
                (long) allocations.size());

        metrics.put("reservedAllocations",
                countAllocations(
                        allocations,
                        AllocationStatus.RESERVED));

        metrics.put("dispatchedAllocations",
                countAllocations(
                        allocations,
                        AllocationStatus.DISPATCHED));

        metrics.put("completedAllocations",
                countAllocations(
                        allocations,
                        AllocationStatus.COMPLETED));

        metrics.put("failedAllocations",
                countAllocations(
                        allocations,
                        AllocationStatus.FAILED));

        return metrics;
    }

    // Volunteer dashboard
    private Map<String, Long> volunteerMetrics(
            User user,
            LocalDateTime now) {

        Map<String, Long> metrics = new LinkedHashMap<>();

        List<DispatchTask> tasks = dispatchTaskRepository
                .findByVolunteer_Id(user.getId());

        metrics.put("totalTasks", (long) tasks.size());

        metrics.put("pendingAcceptance",
                countTasks(tasks, DispatchStatus.ASSIGNED));

        metrics.put("acceptedTasks",
                countTasks(tasks, DispatchStatus.ACCEPTED));

        metrics.put("inTransit",
                countTasks(tasks, DispatchStatus.PICKED_UP));

        metrics.put("awaitingConfirmation",
                countTasks(tasks, DispatchStatus.DELIVERED));

        metrics.put("confirmedDeliveries",
                countTasks(tasks, DispatchStatus.CONFIRMED));

        metrics.put("reviewRequired",
                countTasks(tasks, DispatchStatus.UNDER_REVIEW));

        metrics.put("overdueTasks",
                tasks.stream()
                        .filter(task ->
                                task.getStatus()
                                        == DispatchStatus.ASSIGNED
                                || task.getStatus()
                                        == DispatchStatus.ACCEPTED
                                || task.getStatus()
                                        == DispatchStatus.PICKED_UP)
                        .filter(task -> !task.getDeliverBy()
                                .isAfter(now))
                        .count());

        return metrics;
    }

    // Check active resource availability
    private boolean isAvailable(
            ResourceOffer offer,
            LocalDateTime now) {

        return offer.getStatus() == ResourceOfferStatus.OPEN

                && offer.getPartnerOrganization()
                        .getVerificationStatus()
                        == PartnerVerificationStatus.VERIFIED

                && offer.getAvailableQty().signum() > 0

                && !offer.getAvailableFrom().isAfter(now)

                && offer.getAvailableUntil().isAfter(now)

                && (!offer.getCategory().isPerishable()
                    || offer.getExpiresAt() != null)

                && (offer.getExpiresAt() == null
                    || offer.getExpiresAt().isAfter(now));
    }

    private long countAllocations(
            List<Allocation> allocations,
            AllocationStatus status) {

        return allocations.stream()
                .filter(allocation ->
                        allocation.getStatus() == status)
                .count();
    }

    private long countTasks(
            List<DispatchTask> tasks,
            DispatchStatus status) {

        return tasks.stream()
                .filter(task -> task.getStatus() == status)
                .count();
    }
}