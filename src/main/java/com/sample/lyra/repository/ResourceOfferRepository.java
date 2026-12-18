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
}