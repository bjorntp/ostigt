package app.ostigt.cheese.api.dto;

import app.ostigt.cheese.api.validation.HalfStep;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.time.LocalDate;

/** Body for creating or updating a tasting. tastedOn defaults to today. */
public record TastingRequestDTO(
        LocalDate tastedOn,
        @DecimalMin("0.5") @DecimalMax("5.0") @HalfStep BigDecimal rating,
        @Size(max = 5000) String notes,
        @PositiveOrZero BigDecimal price,
        @Size(max = 200) String whereBought) {
}
