package com.sample.lyra.repository;

import com.sample.lyra.entity.Allocation;
import com.sample.lyra.enums.AllocationStatus;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.util.Collection;
import java.util.List;

public interface AllocationRepository
        extends JpaRepository<Allocation, Long> {

    List<Allocation> findByNeed_Id(Long needId);

    List<Allocation> findByOffer_Id(Long offerId);

    List<Allocation> findByCreatedBy_Id(Long userId);

    List<Allocation> findByStatus(AllocationStatus status);

    @Query("""
        SELECT SUM(a.allocatedQty)
        FROM Allocation a
        WHERE a.need.id = :needId
        AND a.status IN :statuses
        """)
    BigDecimal sumAllocatedQuantity(
            @Param("needId") Long needId,
            @Param("statuses")
            Collection<AllocationStatus> statuses);
}