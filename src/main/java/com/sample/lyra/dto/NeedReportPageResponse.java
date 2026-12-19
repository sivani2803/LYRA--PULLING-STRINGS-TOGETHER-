package com.sample.lyra.dto;

import java.util.List;

public record NeedReportPageResponse(

        List<NeedReportResponse> items,

        int page,

        int size,

        long totalElements,

        int totalPages

) {
}