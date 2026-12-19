package com.sample.lyra.repository;

import com.sample.lyra.entity.Allocation;
import com.sample.lyra.enums.AllocationStatus;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import jakarta.persistence.LockModeType;
import java.math.BigDecimal;
import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface AllocationRepository
        extends JpaRepository<Allocation, Long> {

    List<Allocation> findByNeed_Id(Long needId);

    List<Allocation> findByOffer_Id(Long offerId);

    List<Allocation> findByCreatedBy_Id(Long userId);

    List<Allocation> findByStatus(AllocationStatus status);
    List<Allocation> findByOffer_PartnerOrganization_Id(
            Long partnerId);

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
    boolean existsByOffer_Id(Long offerId);
    
    @Query("""
    	    SELECT a.need.id
    	    FROM Allocation a
    	    WHERE a.id = :id
    	    """)
    	Optional<Long> findNeedIdByAllocationId(
    	        @Param("id") Long id);

    	@Query("""
    	    SELECT a.offer.id
    	    FROM Allocation a
    	    WHERE a.id = :id
    	    """)
    	Optional<Long> findOfferIdByAllocationId(
    	        @Param("id") Long id);

    	@Lock(LockModeType.PESSIMISTIC_WRITE)
    	@Query("""
    	    SELECT a
    	    FROM Allocation a
    	    WHERE a.id = :id
    	    """)
    	Optional<Allocation> findByIdForUpdate(
    	        @Param("id") Long id);
    	
    	boolean existsByNeed_IdAndOffer_PartnerOrganization_Id(

    	        Long needId,

    	        Long partnerId
    	);
}