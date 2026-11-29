package app.ostigt.cheese.domain;

import java.time.Instant;
import java.util.Collection;
import java.util.Collections;
import java.util.EnumSet;
import java.util.Set;
import java.util.UUID;

/** A cheese in a user's journal. Tastings are loaded separately, see {@link Tasting}. */
public record Cheese(
        UUID id,
        UUID ownerId,
        String name,
        String producer,
        String origin,
        Milk milk,
        Integer ageMonths,
        Boolean wouldBuyAgain,
        Set<CheeseType> types,
        Instant createdAt,
        Instant updatedAt) {

    public Cheese {
        types = types == null || types.isEmpty()
                ? Set.of()
                : Collections.unmodifiableSet(EnumSet.copyOf(types));
    }

    public Cheese withTypes(Collection<CheeseType> newTypes) {
        return new Cheese(id, ownerId, name, producer, origin, milk, ageMonths, wouldBuyAgain,
                newTypes.isEmpty() ? Set.of() : EnumSet.copyOf(newTypes), createdAt, updatedAt);
    }
}
