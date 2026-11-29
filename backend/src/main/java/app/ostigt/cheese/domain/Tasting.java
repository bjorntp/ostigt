package app.ostigt.cheese.domain;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

/** One occasion of eating a cheese. Rating is 0.5–5 in half steps, or null. */
public record Tasting(
        UUID id,
        UUID cheeseId,
        LocalDate tastedOn,
        BigDecimal rating,
        String notes,
        BigDecimal price,
        String whereBought,
        Instant createdAt) {
}
