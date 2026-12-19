package com.sample.lyra.repository;

import com.sample.lyra.entity.AuditEvent;

import org.springframework.data.jpa.repository.JpaRepository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import java.util.List;

public interface AuditEventRepository
        extends JpaRepository<AuditEvent, Long> {

    List<AuditEvent> findByActor_Id(Long actorId);

    List<AuditEvent> findByEntityTypeAndEntityIdOrderByCreatedAtDesc(
            String entityType, Long entityId);

    List<AuditEvent> findByActionOrderByCreatedAtDesc(
            String action);
    Page<AuditEvent> findByEntityTypeAndEntityId(
            String entityType,
            Long entityId,
            Pageable pageable);
}