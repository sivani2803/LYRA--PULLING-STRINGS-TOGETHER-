package com.sample.lyra.scheduler;

import java.time.LocalDateTime;
import java.util.List;

import com.sample.lyra.enums.NeedVerificationStatus;
import com.sample.lyra.enums.ResourceOfferStatus;

import com.sample.lyra.repository.AidNeedRepository;
import com.sample.lyra.repository.ResourceOfferRepository;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
@ConditionalOnProperty(
        name = "app.lifecycle.enabled",
        havingValue = "true"
)
public class LifecycleScheduler {

    private static final Logger logger =
            LoggerFactory.getLogger(LifecycleScheduler.class);

    private final AidNeedRepository aidNeedRepository;

    private final ResourceOfferRepository resourceOfferRepository;

    public LifecycleScheduler(

            AidNeedRepository aidNeedRepository,

            ResourceOfferRepository resourceOfferRepository) {

        this.aidNeedRepository = aidNeedRepository;

        this.resourceOfferRepository = resourceOfferRepository;
    }

    // Automatically expire outdated aid needs

    @Scheduled(
            fixedDelayString =
                    "${app.lifecycle.expiry-interval-ms:60000}",
            initialDelay = 10000
    )
    public void expireAidNeeds() {

        LocalDateTime now = LocalDateTime.now();

        int expiredCount =
                aidNeedRepository.expireOutdatedNeeds(

                        NeedVerificationStatus.EXPIRED,

                        List.of(
                                NeedVerificationStatus.SUBMITTED,
                                NeedVerificationStatus.VERIFIED
                        ),

                        now
                );

        if (expiredCount > 0) {

            logger.info(
                    "LYRA: {} aid needs expired",
                    expiredCount
            );
        }
    }

    // Automatically expire outdated resource offers

    @Scheduled(
            fixedDelayString =
                    "${app.lifecycle.expiry-interval-ms:60000}",
            initialDelay = 10000
    )
    public void expireResourceOffers() {

        LocalDateTime now = LocalDateTime.now();

        int expiredCount =
                resourceOfferRepository.expireOutdatedOffers(

                        ResourceOfferStatus.EXPIRED,

                        List.of(
                                ResourceOfferStatus.OPEN,
                                ResourceOfferStatus.DEPLETED
                        ),

                        now
                );

        if (expiredCount > 0) {

            logger.info(
                    "LYRA: {} resource offers expired",
                    expiredCount
            );
        }
    }
}