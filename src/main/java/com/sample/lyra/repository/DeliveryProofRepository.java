package com.sample.lyra.repository;

import java.math.BigDecimal;
import java.util.Optional;

import com.sample.lyra.entity.DeliveryProof;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface DeliveryProofRepository
        extends JpaRepository<DeliveryProof, Long> {

    Optional<DeliveryProof> findByDispatchTask_Id(
            Long dispatchId);

    boolean existsByDispatchTask_Id(Long dispatchId);

    @Query("""
        SELECT COALESCE(SUM(p.confirmedQty), 0)
        FROM DeliveryProof p
        WHERE p.dispatchTask.allocation.need.id = :needId
        """)
    BigDecimal sumConfirmedQuantity(
            @Param("needId") Long needId);
}