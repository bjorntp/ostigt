package app.ostigt.cheese.service;

import app.ostigt.cheese.api.dto.CheeseDetailDTO;
import app.ostigt.cheese.api.dto.CheeseRequestDTO;
import app.ostigt.cheese.api.dto.CheeseSummaryDTO;
import app.ostigt.cheese.api.dto.TastingRequestDTO;
import app.ostigt.cheese.api.dto.TastingResponseDTO;
import app.ostigt.cheese.domain.Cheese;
import app.ostigt.cheese.domain.CheeseType;
import app.ostigt.cheese.domain.Milk;
import app.ostigt.cheese.domain.Tasting;
import app.ostigt.cheese.repository.CheeseRepository;
import app.ostigt.cheese.repository.TastingRepository;
import app.ostigt.common.exception.NotFoundException;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.text.Collator;
import java.time.Instant;
import java.time.LocalDate;
import java.util.Comparator;
import java.util.EnumSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

@Service
@Transactional
public class CheeseService {

    public enum Sort { RATING, NAME, RECENT }

    private static final Locale SWEDISH = Locale.forLanguageTag("sv-SE");

    private final CheeseRepository cheeses;
    private final TastingRepository tastings;

    public CheeseService(CheeseRepository cheeses, TastingRepository tastings) {
        this.cheeses = cheeses;
        this.tastings = tastings;
    }

    /**
     * A personal journal holds at most a few thousand cheeses, so this loads them with three queries and
     * filters and sorts in memory. Move the filtering into SQL if the list ever gets large.
     */
    @Transactional(readOnly = true)
    /** @param types a cheese matches if it has any of these; empty or null means all */
    public List<CheeseSummaryDTO> list(UUID ownerId, String query, Milk milk, List<CheeseType> types, Sort sort) {
        String q = StringUtils.hasText(query) ? query.trim().toLowerCase(Locale.ROOT) : null;
        Set<CheeseType> wanted = types == null || types.isEmpty() ? Set.of() : EnumSet.copyOf(types);

        // Swedish alphabetical order: ... X Y Z Å Ä Ö, case-insensitive.
        Collator swedish = Collator.getInstance(SWEDISH);
        swedish.setStrength(Collator.SECONDARY);
        Comparator<CheeseSummaryDTO> byName = Comparator.comparing(CheeseSummaryDTO::name, swedish);
        Comparator<CheeseSummaryDTO> order = switch (sort) {
            case NAME -> byName;
            case RECENT -> Comparator.comparing(CheeseSummaryDTO::lastTastedOn,
                    Comparator.nullsLast(Comparator.reverseOrder())).thenComparing(byName);
            case RATING -> Comparator.comparing(CheeseSummaryDTO::avgRating,
                    Comparator.nullsLast(Comparator.reverseOrder())).thenComparing(byName);
        };

        // Tastings come back newest first, and groupingBy keeps that order within each cheese.
        Map<UUID, List<Tasting>> tastingsByCheese = tastings.findAllByOwner(ownerId).stream()
                .collect(Collectors.groupingBy(Tasting::cheeseId));

        return cheeses.findAllByOwner(ownerId).stream()
                .filter(c -> milk == null || c.milk() == milk)
                .filter(c -> q == null || contains(c.name(), q) || contains(c.origin(), q) || contains(c.producer(), q))
                .filter(c -> wanted.isEmpty() || c.types().stream().anyMatch(wanted::contains))
                .map(c -> toSummary(c, tastingsByCheese.getOrDefault(c.id(), List.of())))
                .sorted(order)
                .toList();
    }

    @Transactional(readOnly = true)
    public CheeseDetailDTO get(UUID ownerId, UUID id) {
        Cheese cheese = find(ownerId, id);
        return toDetail(cheese, tastings.findByCheese(cheese.id()));
    }

    public CheeseDetailDTO create(UUID ownerId, CheeseRequestDTO request) {
        Instant now = Instant.now();
        Cheese cheese = toCheese(UUID.randomUUID(), ownerId, request, now, now);
        cheeses.insert(cheese);
        if (request.firstTasting() != null) {
            tastings.insert(toTasting(UUID.randomUUID(), cheese.id(), request.firstTasting(), now));
        }
        return get(ownerId, cheese.id());
    }

    public CheeseDetailDTO update(UUID ownerId, UUID id, CheeseRequestDTO request) {
        Cheese existing = find(ownerId, id);
        cheeses.update(toCheese(existing.id(), ownerId, request, existing.createdAt(), Instant.now()));
        return get(ownerId, id);
    }

    public void delete(UUID ownerId, UUID id) {
        if (!cheeses.delete(id, ownerId)) {
            throw new NotFoundException("Cheese");
        }
    }

    public TastingResponseDTO addTasting(UUID ownerId, UUID cheeseId, TastingRequestDTO request) {
        Cheese cheese = find(ownerId, cheeseId);
        Tasting tasting = toTasting(UUID.randomUUID(), cheese.id(), request, Instant.now());
        tastings.insert(tasting);
        return toResponse(tasting);
    }

    public TastingResponseDTO updateTasting(UUID ownerId, UUID tastingId, TastingRequestDTO request) {
        Tasting existing = findTasting(ownerId, tastingId);
        Tasting updated = toTasting(existing.id(), existing.cheeseId(), request, existing.createdAt());
        tastings.update(updated);
        return toResponse(updated);
    }

    public void deleteTasting(UUID ownerId, UUID tastingId) {
        tastings.delete(findTasting(ownerId, tastingId).id());
    }

    private Cheese find(UUID ownerId, UUID id) {
        return cheeses.findById(id, ownerId).orElseThrow(() -> new NotFoundException("Cheese"));
    }

    private Tasting findTasting(UUID ownerId, UUID id) {
        return tastings.findById(id, ownerId).orElseThrow(() -> new NotFoundException("Tasting"));
    }

    private static Cheese toCheese(UUID id, UUID ownerId, CheeseRequestDTO r, Instant createdAt, Instant updatedAt) {
        return new Cheese(id, ownerId, r.name().trim(), clean(r.producer()), clean(r.origin()), r.milk(),
                r.ageMonths(), r.wouldBuyAgain(), r.types(), createdAt, updatedAt);
    }

    private static Tasting toTasting(UUID id, UUID cheeseId, TastingRequestDTO r, Instant createdAt) {
        LocalDate tastedOn = r.tastedOn() != null ? r.tastedOn() : LocalDate.now();
        return new Tasting(id, cheeseId, tastedOn, r.rating(), clean(r.notes()), r.price(), clean(r.whereBought()),
                createdAt);
    }

    /** @param tastings newest first */
    private static CheeseSummaryDTO toSummary(Cheese c, List<Tasting> tastings) {
        BigDecimal latest = tastings.stream().map(Tasting::rating).filter(Objects::nonNull).findFirst().orElse(null);
        LocalDate lastTasted = tastings.isEmpty() ? null : tastings.getFirst().tastedOn();
        return new CheeseSummaryDTO(c.id(), c.name(), c.producer(), c.origin(), c.milk(), sortedTypes(c),
                average(tastings), latest, tastings.size(), lastTasted);
    }

    /** @param tastings newest first */
    private static CheeseDetailDTO toDetail(Cheese c, List<Tasting> tastings) {
        return new CheeseDetailDTO(c.id(), c.name(), c.producer(), c.origin(), c.milk(), c.ageMonths(),
                c.wouldBuyAgain(), sortedTypes(c), average(tastings),
                tastings.stream().map(CheeseService::toResponse).toList(), c.createdAt(), c.updatedAt());
    }

    private static TastingResponseDTO toResponse(Tasting t) {
        return new TastingResponseDTO(t.id(), t.tastedOn(), t.rating(), t.notes(), t.price(), t.whereBought());
    }

    /** In enum order: soft to hard, then special groups. */
    private static List<CheeseType> sortedTypes(Cheese c) {
        return c.types().stream().sorted().toList();
    }

    private static BigDecimal average(List<Tasting> tastings) {
        List<BigDecimal> ratings = tastings.stream().map(Tasting::rating).filter(Objects::nonNull).toList();
        if (ratings.isEmpty()) {
            return null;
        }
        return ratings.stream().reduce(BigDecimal.ZERO, BigDecimal::add)
                .divide(BigDecimal.valueOf(ratings.size()), 1, RoundingMode.HALF_UP);
    }

    private static boolean contains(String value, String lowerQuery) {
        return value != null && value.toLowerCase(Locale.ROOT).contains(lowerQuery);
    }

    private static String clean(String value) {
        return StringUtils.hasText(value) ? value.trim() : null;
    }
}
