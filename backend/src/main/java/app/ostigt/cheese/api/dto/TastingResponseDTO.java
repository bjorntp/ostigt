package app.ostigt.cheese.api.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

public record TastingResponseDTO(
        UUID id,
        LocalDate tastedOn,
        BigDecimal rating,
        String notes,
        BigDecimal price,
        String whereBought) {
}
