package com.sample.lyra.repository;

import com.sample.lyra.entity.ResourceOffer;
import com.sample.lyra.enums.ResourceOfferStatus;

import jakarta.persistence.LockModeType;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;
import java.time.LocalDateTime;

import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.Optional;
import java.time.LocalDateTime;
import java.util.Collection;

import com.sample.lyra.enums.ResourceOfferStatus;

import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;

public interface ResourceOfferRepository
        extends JpaRepository<ResourceOffer, Long> {

    List<ResourceOffer> findByPartnerOrganization_Id(
            Long partnerId);

    List<ResourceOffer> findByStatus(
            ResourceOfferStatus status);

    List<ResourceOffer> findByCategory_IdAndArea_IdAndStatus(
            Long categoryId,
            Long areaId,
            ResourceOfferStatus status);

    List<ResourceOffer> findByExpiresAtBetween(
            LocalDateTime start,
            LocalDateTime end);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT r FROM ResourceOffer r WHERE r.id = :id")
    Optional<ResourceOffer> findByIdForUpdate(
            @Param("id") Long id);
    @Query("""
    	    SELECT o.partnerOrganization.id
    	    FROM ResourceOffer o
    	    WHERE o.id = :offerId
    	    """)
    	Optional<Long> findPartnerIdByOfferId(
    	        @Param("offerId") Long offerId);
    
    @Modifying(
            clearAutomatically = true,
            flushAutomatically = true
    )
    @Transactional
    @Query("""
        UPDATE ResourceOffer o
        SET o.status = :expiredStatus,
            o.updatedAt = :now
        WHERE o.status IN :activeStatuses
        AND (
            o.availableUntil <= :now
            OR (
                o.expiresAt IS NOT NULL
                AND o.expiresAt <= :now
            )
        )
        """)
    int expireOutdatedOffers(

            @Param("expiredStatus")
            ResourceOfferStatus expiredStatus,

            @Param("activeStatuses")
            Collection<ResourceOfferStatus> activeStatuses,

            @Param("now")
            LocalDateTime now
    );
}