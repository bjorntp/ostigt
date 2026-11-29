package app.ostigt.cheese.api.dto;

import app.ostigt.cheese.domain.CheeseType;
import app.ostigt.cheese.domain.Milk;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;
import java.util.Set;

/** Body for creating or updating a cheese. Mirror by hand in the frontend. */
public record CheeseRequestDTO(
        @NotBlank @Size(max = 200) String name,
        @Size(max = 200) String producer,
        @Size(max = 100) String origin,
        Milk milk,
        @PositiveOrZero Integer ageMonths,
        Boolean wouldBuyAgain,
        /* Null is treated as no types. */
        Set<CheeseType> types,
        /* Only used on create: lets the "Add cheese" form save the first tasting in one request. */
        @Valid TastingRequestDTO firstTasting) {
}
