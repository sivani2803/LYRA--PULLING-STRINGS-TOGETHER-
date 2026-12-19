package com.sample.lyra.repository;

import com.sample.lyra.entity.DispatchTask;
import com.sample.lyra.enums.DispatchStatus;

import jakarta.persistence.LockModeType;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface DispatchTaskRepository
        extends JpaRepository<DispatchTask, Long> {

    List<DispatchTask> findByVolunteer_Id(Long volunteerId);

    List<DispatchTask> findByVolunteer_IdAndStatus(
            Long volunteerId, DispatchStatus status);

    List<DispatchTask> findByStatus(DispatchStatus status);

    Optional<DispatchTask> findByAllocation_Id(
            Long allocationId);

    boolean existsByAllocation_Id(Long allocationId);

    
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT d FROM DispatchTask d WHERE d.id = :id")
    Optional<DispatchTask> findByIdForUpdate(
            @Param("id") Long id);
    
    @Query("""
    	    SELECT d.allocation.id
    	    FROM DispatchTask d
    	    WHERE d.id = :id
    	    """)
    	Optional<Long> findAllocationIdByDispatchId(
    	        @Param("id") Long id);
    boolean existsByVolunteer_IdAndAllocation_Need_Id(

            Long volunteerId,

            Long needId
    );
}