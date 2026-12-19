package com.sample.lyra.Controller;

import com.sample.lyra.dto.NeedReportRequest;
import com.sample.lyra.dto.NeedReportResponse;
import com.sample.lyra.dto.NeedReportPageResponse;

import com.sample.lyra.service.NeedReportService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;

import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;

@RestController
@RequestMapping("/api/needs/{needId}/reports")
public class NeedReportController {

    private final NeedReportService needReportService;

    public NeedReportController(
            NeedReportService needReportService) {

        this.needReportService = needReportService;
    }

    @PostMapping
    public ResponseEntity<NeedReportResponse> submitReport(

            @PathVariable("needId") Long needId,

            @Valid @RequestBody NeedReportRequest request,

            Authentication authentication) {

        return ResponseEntity.status(HttpStatus.CREATED)

                .body(needReportService.submitReport(

                        needId,

                        request,

                        authentication.getName()
                ));
    }

    @GetMapping
    public ResponseEntity<NeedReportPageResponse> getReports(

            @PathVariable("needId") Long needId,

            @RequestParam(defaultValue = "0") int page,

            @RequestParam(defaultValue = "20") int size,

            Authentication authentication) {

        return ResponseEntity.ok(

                needReportService.getReports(

                        needId,

                        authentication.getName(),

                        page,

                        size
                ));
    }
}