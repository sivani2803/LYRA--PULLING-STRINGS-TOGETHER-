package com.sample.lyra.dto;

import java.time.LocalDateTime;

public record NeedReportResponse(

        Long id,

        Long needId,

        Long reportedById,

        String description,

        LocalDateTime reportedAt

) {
}