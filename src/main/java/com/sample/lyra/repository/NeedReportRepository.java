package com.sample.lyra.repository;

import com.sample.lyra.entity.NeedReport;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface NeedReportRepository
        extends JpaRepository<NeedReport, Long> {

    List<NeedReport> findByNeed_Id(Long needId);

    List<NeedReport> findByReportedBy_Id(Long userId);
}