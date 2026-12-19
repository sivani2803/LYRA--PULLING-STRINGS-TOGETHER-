package com.sample.lyra.scheduler;

import com.sample.lyra.service.ReminderService;

import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
@ConditionalOnProperty(
        name = "app.lifecycle.enabled",
        havingValue = "true"
)
public class ReminderScheduler {

    private final ReminderService reminderService;

    public ReminderScheduler(
            ReminderService reminderService) {

        this.reminderService = reminderService;
    }

    @Scheduled(
            fixedDelayString =
                    "${app.lifecycle.reminder-interval-ms:300000}",
            initialDelay = 15000
    )
    public void checkReminders() {

        reminderService.generateReminders();
    }
}