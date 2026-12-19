package com.sample.lyra.repository;

import com.sample.lyra.entity.ServiceArea;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ServiceAreaRepository
        extends JpaRepository<ServiceArea, Long> {

    List<ServiceArea> findByDistrictIgnoreCase(String district);

    List<ServiceArea> findByStateIgnoreCase(String state);

    List<ServiceArea> findByAreaNameContainingIgnoreCase(
            String areaName);
}