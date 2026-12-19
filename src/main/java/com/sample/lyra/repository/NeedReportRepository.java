package com.sample.lyra.repository;

import java.util.List;

import com.sample.lyra.entity.NeedReport;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface NeedReportRepository
        extends JpaRepository<NeedReport, Long> {

    List<NeedReport> findByNeed_Id(Long needId);

    List<NeedReport> findByReportedBy_Id(Long userId);

    Page<NeedReport> findByNeed_IdOrderByReportedAtDesc(
            Long needId,
            Pageable pageable
    );

    Page<NeedReport>
            findByNeed_IdAndReportedBy_IdOrderByReportedAtDesc(
                    Long needId,
                    Long userId,
                    Pageable pageable
    );
}