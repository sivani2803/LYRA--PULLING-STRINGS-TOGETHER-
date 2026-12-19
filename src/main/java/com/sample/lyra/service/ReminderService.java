package com.sample.lyra.service;

import java.time.LocalDateTime;
import java.util.List;
import java.math.BigDecimal;

import com.sample.lyra.entity.User;
import com.sample.lyra.entity.AidNeed;
import com.sample.lyra.entity.ResourceOffer;
import com.sample.lyra.entity.DispatchTask;

import com.sample.lyra.enums.Role;
import com.sample.lyra.enums.AccountStatus;
import com.sample.lyra.enums.NeedVerificationStatus;
import com.sample.lyra.enums.ResourceOfferStatus;
import com.sample.lyra.enums.DispatchStatus;
import com.sample.lyra.enums.PartnerVerificationStatus;

import com.sample.lyra.repository.UserRepository;
import com.sample.lyra.repository.AidNeedRepository;
import com.sample.lyra.repository.ResourceOfferRepository;
import com.sample.lyra.repository.DispatchTaskRepository;
import com.sample.lyra.repository.NotificationRepository;
import com.sample.lyra.repository.DeliveryProofRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ReminderService {

    private final UserRepository userRepository;

    private final AidNeedRepository aidNeedRepository;

    private final ResourceOfferRepository resourceOfferRepository;

    private final DispatchTaskRepository dispatchTaskRepository;

    private final NotificationRepository notificationRepository;

    private final DeliveryProofRepository deliveryProofRepository;

    public ReminderService(

            UserRepository userRepository,

            AidNeedRepository aidNeedRepository,

            ResourceOfferRepository resourceOfferRepository,

            DispatchTaskRepository dispatchTaskRepository,

            NotificationRepository notificationRepository,

            DeliveryProofRepository deliveryProofRepository) {

        this.userRepository = userRepository;

        this.aidNeedRepository = aidNeedRepository;

        this.resourceOfferRepository = resourceOfferRepository;

        this.dispatchTaskRepository = dispatchTaskRepository;

        this.notificationRepository = notificationRepository;

        this.deliveryProofRepository = deliveryProofRepository;
    }

    @Transactional
    public void generateReminders() {

        LocalDateTime now = LocalDateTime.now();

        LocalDateTime upcomingDeadline = now.plusHours(24);

        remindPartners(now, upcomingDeadline);

        remindCoordinators(now, upcomingDeadline);

        remindOverdueDeliveries(now);
    }

    // Resource expiry reminders

    private void remindPartners(
            LocalDateTime now,
            LocalDateTime upcomingDeadline) {

        List<ResourceOffer> offers =
                resourceOfferRepository.findByStatus(
                        ResourceOfferStatus.OPEN);

        for (ResourceOffer offer : offers) {

            if (offer.getAvailableQty().signum() <= 0) {
                continue;
            }

            if (offer.getPartnerOrganization()
                    .getVerificationStatus()
                    != PartnerVerificationStatus.VERIFIED) {

                continue;
            }

            LocalDateTime deadline =
                    offer.getAvailableUntil();

            LocalDateTime expiry =
                    offer.getExpiresAt();

            if (expiry != null
                    && (deadline == null
                        || expiry.isBefore(deadline))) {

                deadline = expiry;
            }

            if (!isUpcoming(deadline, now, upcomingDeadline)) {

                continue;
            }

            List<User> partners = userRepository
                    .findByPartnerOrganization_Id(
                            offer.getPartnerOrganization().getId());

            for (User partner : partners) {

                sendReminder(

                        partner,

                        Role.PARTNER,

                        "OFFER_EXPIRING",

                        offer.getId(),

                        deadline,

                        "Resource offer #" + offer.getId()
                        + " is approaching its expiry deadline. "
                        + "Please review the remaining resources."
                );
            }
        }
    }

    // Aid need expiry reminders

    private void remindCoordinators(
            LocalDateTime now,
            LocalDateTime upcomingDeadline) {

        List<NeedVerificationStatus> statuses = List.of(

                NeedVerificationStatus.SUBMITTED,

                NeedVerificationStatus.VERIFIED
        );

        for (NeedVerificationStatus status : statuses) {

            List<AidNeed> needs =
                    aidNeedRepository.findByVerificationStatus(
                            status);

            for (AidNeed need : needs) {

                if (!isUpcoming(
                        need.getValidUntil(),
                        now,
                        upcomingDeadline)) {

                    continue;
                }

                // Skip fully fulfilled aid needs

                BigDecimal confirmed =
                        deliveryProofRepository
                                .sumConfirmedQuantity(need.getId());

                if (confirmed != null
                        && confirmed.compareTo(
                                need.getRequestedQty()) >= 0) {

                    continue;
                }

                sendReminder(

                        need.getCreatedBy(),

                        Role.COORDINATOR,

                        "NEED_EXPIRING",

                        need.getId(),

                        need.getValidUntil(),

                        "Aid need #" + need.getId()
                        + " will expire within 24 hours. "
                        + "Please review its fulfilment status."
                );
            }
        }
    }

    // Overdue delivery reminders

    private void remindOverdueDeliveries(
            LocalDateTime now) {

        List<DispatchStatus> statuses = List.of(

                DispatchStatus.ASSIGNED,

                DispatchStatus.ACCEPTED,

                DispatchStatus.PICKED_UP
        );

        for (DispatchStatus status : statuses) {

            List<DispatchTask> tasks =
                    dispatchTaskRepository.findByStatus(status);

            for (DispatchTask task : tasks) {

                if (task.getDeliverBy() == null
                        || task.getDeliverBy().isAfter(now)) {

                    continue;
                }

                sendReminder(

                        task.getVolunteer(),

                        Role.VOLUNTEER,

                        "DELIVERY_OVERDUE",

                        task.getId(),

                        task.getDeliverBy(),

                        "Dispatch task #" + task.getId()
                        + " is overdue. Review the task and "
                        + "contact your coordinator before proceeding."
                );

                sendReminder(

                        task.getAssignedBy(),

                        Role.COORDINATOR,

                        "DELIVERY_OVERDUE",

                        task.getId(),

                        task.getDeliverBy(),

                        "Dispatch task #" + task.getId()
                        + " has exceeded its delivery deadline. "
                        + "Please review the delivery status."
                );
            }
        }
    }

    // Check whether a deadline is within the next 24 hours

    private boolean isUpcoming(

            LocalDateTime deadline,

            LocalDateTime now,

            LocalDateTime upcomingDeadline) {

        return deadline != null

                && deadline.isAfter(now)

                && !deadline.isAfter(upcomingDeadline);
    }

    // Save notification without creating duplicates

    private void sendReminder(

            User user,

            Role expectedRole,

            String type,

            Long entityId,

            LocalDateTime deadline,

            String message) {

        if (user == null

                || user.getRole() != expectedRole

                || user.getAccountStatus()
                        != AccountStatus.ACTIVE) {

            return;
        }

        String reminderKey = type

                + ":" + entityId

                + ":" + user.getId()

                + ":" + deadline;

        notificationRepository.insertReminder(

                user.getId(),

                type,

                message,

                reminderKey
        );
    }
}