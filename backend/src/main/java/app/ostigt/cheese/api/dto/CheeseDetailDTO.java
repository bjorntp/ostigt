package app.ostigt.cheese.api.dto;

import app.ostigt.cheese.domain.CheeseType;
import app.ostigt.cheese.domain.Milk;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

/** A cheese with all its tastings, newest first. */
public record CheeseDetailDTO(
        UUID id,
        String name,
        String producer,
        String origin,
        Milk milk,
        Integer ageMonths,
        Boolean wouldBuyAgain,
        List<CheeseType> types,
        BigDecimal avgRating,
        List<TastingResponseDTO> tastings,
        Instant createdAt,
        Instant updatedAt) {
}
