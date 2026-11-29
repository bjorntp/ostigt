package app.ostigt.cheese.api.dto;

import app.ostigt.cheese.domain.CheeseType;
import app.ostigt.cheese.domain.Milk;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

/** One row in the cheese list. */
public record CheeseSummaryDTO(
        UUID id,
        String name,
        String producer,
        String origin,
        Milk milk,
        List<CheeseType> types,
        BigDecimal avgRating,
        BigDecimal latestRating,
        int tastingCount,
        LocalDate lastTastedOn) {
}
