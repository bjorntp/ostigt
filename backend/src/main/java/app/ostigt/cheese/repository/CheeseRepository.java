package app.ostigt.cheese.repository;

import app.ostigt.cheese.domain.Cheese;
import app.ostigt.cheese.domain.CheeseType;
import app.ostigt.cheese.repository.mapper.CheeseRowMapper;
import app.ostigt.common.sql.SqlFile;
import app.ostigt.common.sql.SqlTypes;
import java.util.EnumSet;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

/** Cheeses and their types. Every query is scoped to the owner. */
@Repository
public class CheeseRepository {

    private static final String FIND_ALL_BY_OWNER = SqlFile.load("cheese/find-all-by-owner");
    private static final String FIND_BY_ID = SqlFile.load("cheese/find-by-id");
    private static final String INSERT = SqlFile.load("cheese/insert");
    private static final String UPDATE = SqlFile.load("cheese/update");
    private static final String DELETE = SqlFile.load("cheese/delete");

    private static final String TYPES_FIND_ALL_BY_OWNER = SqlFile.load("type/find-all-by-owner");
    private static final String TYPES_FIND_BY_CHEESE = SqlFile.load("type/find-by-cheese");
    private static final String TYPES_INSERT = SqlFile.load("type/insert");
    private static final String TYPES_DELETE_BY_CHEESE = SqlFile.load("type/delete-by-cheese");

    private record CheeseTypeRow(UUID cheeseId, CheeseType type) {
    }

    private final JdbcClient jdbc;
    private final CheeseRowMapper rowMapper = new CheeseRowMapper();

    public CheeseRepository(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    public List<Cheese> findAllByOwner(UUID ownerId) {
        Map<UUID, Set<CheeseType>> types = jdbc.sql(TYPES_FIND_ALL_BY_OWNER)
                .param("ownerId", ownerId)
                .query((rs, i) -> new CheeseTypeRow(
                        rs.getObject("cheese_id", UUID.class), CheeseType.valueOf(rs.getString("type"))))
                .stream()
                .collect(Collectors.groupingBy(CheeseTypeRow::cheeseId, Collectors.mapping(CheeseTypeRow::type,
                        Collectors.toCollection(() -> EnumSet.noneOf(CheeseType.class)))));

        return jdbc.sql(FIND_ALL_BY_OWNER)
                .param("ownerId", ownerId)
                .query(rowMapper)
                .stream()
                .map(c -> c.withTypes(types.getOrDefault(c.id(), Set.of())))
                .toList();
    }

    public Optional<Cheese> findById(UUID id, UUID ownerId) {
        return jdbc.sql(FIND_BY_ID)
                .param("id", id)
                .param("ownerId", ownerId)
                .query(rowMapper)
                .optional()
                .map(c -> c.withTypes(findTypes(c.id())));
    }

    public void insert(Cheese cheese) {
        bindFields(jdbc.sql(INSERT), cheese)
                .param("createdAt", SqlTypes.timestamp(cheese.createdAt()))
                .update();
        insertTypes(cheese);
    }

    /** @return false if the cheese doesn't exist or belongs to someone else */
    public boolean update(Cheese cheese) {
        int rows = bindFields(jdbc.sql(UPDATE), cheese).update();
        if (rows == 0) {
            return false;
        }
        jdbc.sql(TYPES_DELETE_BY_CHEESE).param("cheeseId", cheese.id()).update();
        insertTypes(cheese);
        return true;
    }

    /** Tastings and types are removed by ON DELETE CASCADE. */
    public boolean delete(UUID id, UUID ownerId) {
        return jdbc.sql(DELETE).param("id", id).param("ownerId", ownerId).update() > 0;
    }

    private List<CheeseType> findTypes(UUID cheeseId) {
        return jdbc.sql(TYPES_FIND_BY_CHEESE)
                .param("cheeseId", cheeseId)
                .query(String.class)
                .list()
                .stream()
                .map(CheeseType::valueOf)
                .toList();
    }

    private void insertTypes(Cheese cheese) {
        for (CheeseType type : cheese.types()) {
            jdbc.sql(TYPES_INSERT).param("cheeseId", cheese.id()).param("type", type.name()).update();
        }
    }

    private static JdbcClient.StatementSpec bindFields(JdbcClient.StatementSpec statement, Cheese cheese) {
        return statement
                .param("id", cheese.id())
                .param("ownerId", cheese.ownerId())
                .param("name", cheese.name())
                .param("producer", cheese.producer())
                .param("origin", cheese.origin())
                .param("milk", cheese.milk() == null ? null : cheese.milk().name())
                .param("ageMonths", cheese.ageMonths())
                .param("wouldBuyAgain", cheese.wouldBuyAgain())
                .param("updatedAt", SqlTypes.timestamp(cheese.updatedAt()));
    }
}
