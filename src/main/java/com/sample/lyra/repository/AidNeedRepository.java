package com.sample.lyra.repository;

import com.sample.lyra.entity.AidNeed;
import com.sample.lyra.enums.NeedVerificationStatus;

import jakarta.persistence.LockModeType;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

import java.time.LocalDateTime;
import java.util.Collection;
import com.sample.lyra.enums.NeedVerificationStatus;

import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;

public interface AidNeedRepository
        extends JpaRepository<AidNeed, Long> {

    List<AidNeed> findByVerificationStatus(
            NeedVerificationStatus verificationStatus);

    List<AidNeed> findByArea_Id(Long areaId);

    List<AidNeed> findByCreatedBy_Id(Long userId);

    List<AidNeed> findByCategory_IdAndArea_Id(
            Long categoryId, Long areaId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT n FROM AidNeed n WHERE n.id = :id")
    Optional<AidNeed> findByIdForUpdate(
            @Param("id") Long id);
    
    @Modifying(
            clearAutomatically = true,
            flushAutomatically = true
    )
    @Transactional
    @Query("""
        UPDATE AidNeed n
        SET n.verificationStatus = :expiredStatus,
            n.updatedAt = :now
        WHERE n.verificationStatus IN :activeStatuses
        AND n.validUntil <= :now
        """)
    int expireOutdatedNeeds(

            @Param("expiredStatus")
            NeedVerificationStatus expiredStatus,

            @Param("activeStatuses")
            Collection<NeedVerificationStatus> activeStatuses,

            @Param("now")
            LocalDateTime now
    );
}