package com.sample.lyra.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record NeedReportRequest(

        @NotBlank(message = "Description is required")
        @Size(min = 10, max = 2000,
              message = "Description must contain 10 to 2000 characters")
        String description

) {
}