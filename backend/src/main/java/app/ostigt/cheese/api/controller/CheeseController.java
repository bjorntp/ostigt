package app.ostigt.cheese.api.controller;

import app.ostigt.auth.domain.AppUserPrincipal;
import app.ostigt.cheese.api.dto.CheeseDetailDTO;
import app.ostigt.cheese.api.dto.CheeseRequestDTO;
import app.ostigt.cheese.api.dto.CheeseSummaryDTO;
import app.ostigt.cheese.api.dto.TastingRequestDTO;
import app.ostigt.cheese.api.dto.TastingResponseDTO;
import app.ostigt.cheese.domain.CheeseType;
import app.ostigt.cheese.domain.Milk;
import app.ostigt.cheese.service.CheeseService;
import jakarta.validation.Valid;
import java.util.List;
import java.util.Locale;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api")
public class CheeseController {

    private final CheeseService service;

    public CheeseController(CheeseService service) {
        this.service = service;
    }

    /**
     * @param q       matches name, origin or producer (case-insensitive)
     * @param milk    COW, GOAT, SHEEP, BUFFALO or MIXED
     * @param type    repeatable; a cheese matches if it has any of the given types
     * @param sort    rating (default), name or recent
     */
    @GetMapping("/cheeses")
    public List<CheeseSummaryDTO> list(
            @AuthenticationPrincipal AppUserPrincipal user,
            @RequestParam(required = false) String q,
            @RequestParam(required = false) Milk milk,
            @RequestParam(required = false) List<CheeseType> type,
            @RequestParam(defaultValue = "rating") String sort) {
        CheeseService.Sort order;
        try {
            order = CheeseService.Sort.valueOf(sort.toUpperCase(Locale.ROOT));
        } catch (IllegalArgumentException e) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "sort must be rating, name or recent");
        }
        return service.list(user.getId(), q, milk, type, order);
    }

    @GetMapping("/cheeses/{id}")
    public CheeseDetailDTO get(@AuthenticationPrincipal AppUserPrincipal user, @PathVariable UUID id) {
        return service.get(user.getId(), id);
    }

    @PostMapping("/cheeses")
    @ResponseStatus(HttpStatus.CREATED)
    public CheeseDetailDTO create(@AuthenticationPrincipal AppUserPrincipal user, @Valid @RequestBody CheeseRequestDTO body) {
        return service.create(user.getId(), body);
    }

    @PutMapping("/cheeses/{id}")
    public CheeseDetailDTO update(
            @AuthenticationPrincipal AppUserPrincipal user, @PathVariable UUID id,
            @Valid @RequestBody CheeseRequestDTO body) {
        return service.update(user.getId(), id, body);
    }

    @DeleteMapping("/cheeses/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@AuthenticationPrincipal AppUserPrincipal user, @PathVariable UUID id) {
        service.delete(user.getId(), id);
    }

    @PostMapping("/cheeses/{id}/tastings")
    @ResponseStatus(HttpStatus.CREATED)
    public TastingResponseDTO addTasting(
            @AuthenticationPrincipal AppUserPrincipal user, @PathVariable UUID id,
            @Valid @RequestBody TastingRequestDTO body) {
        return service.addTasting(user.getId(), id, body);
    }

    @PutMapping("/tastings/{id}")
    public TastingResponseDTO updateTasting(
            @AuthenticationPrincipal AppUserPrincipal user, @PathVariable UUID id,
            @Valid @RequestBody TastingRequestDTO body) {
        return service.updateTasting(user.getId(), id, body);
    }

    @DeleteMapping("/tastings/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteTasting(@AuthenticationPrincipal AppUserPrincipal user, @PathVariable UUID id) {
        service.deleteTasting(user.getId(), id);
    }
}
