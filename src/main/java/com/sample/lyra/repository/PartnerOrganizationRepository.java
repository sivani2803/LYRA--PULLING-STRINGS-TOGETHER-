package com.sample.lyra.repository;

import com.sample.lyra.entity.PartnerOrganization;
import com.sample.lyra.enums.PartnerVerificationStatus;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

import jakarta.persistence.LockModeType;

import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface PartnerOrganizationRepository
        extends JpaRepository<PartnerOrganization, Long> {

    List<PartnerOrganization> findByVerificationStatus(
            PartnerVerificationStatus verificationStatus);

    Optional<PartnerOrganization> findByRegistrationNumber(
            String registrationNumber);

    List<PartnerOrganization> findByServiceArea_Id(
            Long serviceAreaId);
    
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT p FROM PartnerOrganization p WHERE p.id = :id")
    Optional<PartnerOrganization> findByIdForUpdate(
            @Param("id") Long id);
}