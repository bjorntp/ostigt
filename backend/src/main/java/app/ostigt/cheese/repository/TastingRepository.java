package app.ostigt.cheese.repository;

import app.ostigt.cheese.domain.Tasting;
import app.ostigt.cheese.repository.mapper.TastingRowMapper;
import app.ostigt.common.sql.SqlFile;
import app.ostigt.common.sql.SqlTypes;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

/** Tastings, always returned newest first. Ownership is checked through the parent cheese. */
@Repository
public class TastingRepository {

    private static final String FIND_ALL_BY_OWNER = SqlFile.load("tasting/find-all-by-owner");
    private static final String FIND_BY_CHEESE = SqlFile.load("tasting/find-by-cheese");
    private static final String FIND_BY_ID = SqlFile.load("tasting/find-by-id");
    private static final String INSERT = SqlFile.load("tasting/insert");
    private static final String UPDATE = SqlFile.load("tasting/update");
    private static final String DELETE = SqlFile.load("tasting/delete");

    private final JdbcClient jdbc;
    private final TastingRowMapper rowMapper = new TastingRowMapper();

    public TastingRepository(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    public List<Tasting> findAllByOwner(UUID ownerId) {
        return jdbc.sql(FIND_ALL_BY_OWNER).param("ownerId", ownerId).query(rowMapper).list();
    }

    /** Callers must already have checked that the cheese belongs to the current user. */
    public List<Tasting> findByCheese(UUID cheeseId) {
        return jdbc.sql(FIND_BY_CHEESE).param("cheeseId", cheeseId).query(rowMapper).list();
    }

    public Optional<Tasting> findById(UUID id, UUID ownerId) {
        return jdbc.sql(FIND_BY_ID).param("id", id).param("ownerId", ownerId).query(rowMapper).optional();
    }

    public void insert(Tasting tasting) {
        bindFields(jdbc.sql(INSERT), tasting)
                .param("cheeseId", tasting.cheeseId())
                .param("createdAt", SqlTypes.timestamp(tasting.createdAt()))
                .update();
    }

    public void update(Tasting tasting) {
        bindFields(jdbc.sql(UPDATE), tasting).update();
    }

    public void delete(UUID id) {
        jdbc.sql(DELETE).param("id", id).update();
    }

    private static JdbcClient.StatementSpec bindFields(JdbcClient.StatementSpec statement, Tasting tasting) {
        return statement
                .param("id", tasting.id())
                .param("tastedOn", tasting.tastedOn())
                .param("rating", tasting.rating())
                .param("notes", tasting.notes())
                .param("price", tasting.price())
                .param("whereBought", tasting.whereBought());
    }
}
