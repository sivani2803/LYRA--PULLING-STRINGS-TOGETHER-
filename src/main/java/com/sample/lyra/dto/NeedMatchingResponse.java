package com.sample.lyra.dto;

import java.math.BigDecimal;
import java.util.List;

public record NeedMatchingResponse(

    Long needId,
    BigDecimal requestedQty,
    BigDecimal confirmedQty,
    BigDecimal reservedQty,
    BigDecimal remainingQty,
    BigDecimal suggestedTotalQty,
    BigDecimal uncoveredQty,
    List<ResourceMatchResponse> matches

) {
}