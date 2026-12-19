package com.sample.lyra.repository;

import com.sample.lyra.entity.Notification;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

import java.time.LocalDateTime;

import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface NotificationRepository
        extends JpaRepository<Notification, Long> {

    List<Notification> findByUser_IdOrderByCreatedAtDesc(
            Long userId);

    List<Notification> findByUser_IdAndReadAtIsNull(
            Long userId);

    long countByUser_IdAndReadAtIsNull(Long userId);

    Optional<Notification> findByIdAndUser_Id(
            Long id, Long userId);
    
    Page<Notification> findByUser_Id(
            Long userId,
            Pageable pageable);

    Page<Notification> findByUser_IdAndReadAtIsNull(
            Long userId,
            Pageable pageable);

    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Query("""
        UPDATE Notification n
        SET n.readAt = :now
        WHERE n.id = :id
        AND n.user.id = :userId
        AND n.readAt IS NULL
        """)
    int markReadByIdAndUserId(
            @Param("id") Long id,
            @Param("userId") Long userId,
            @Param("now") LocalDateTime now);

    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Query("""
        UPDATE Notification n
        SET n.readAt = :now
        WHERE n.user.id = :userId
        AND n.readAt IS NULL
        """)
    int markAllReadByUserId(
            @Param("userId") Long userId,
            @Param("now") LocalDateTime now);
    
    @Modifying
    @Transactional
    @Query(value = """
        INSERT INTO notifications
        (
            user_id,
            notification_type,
            message,
            reminder_key,
            created_at
        )
        VALUES
        (
            :userId,
            :type,
            :message,
            :reminderKey,
            CURRENT_TIMESTAMP
        )
        ON DUPLICATE KEY UPDATE id = id
        """, nativeQuery = true)
    int insertReminder(

            @Param("userId") Long userId,

            @Param("type") String type,

            @Param("message") String message,

            @Param("reminderKey") String reminderKey
    );
}