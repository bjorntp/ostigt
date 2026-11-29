package app.ostigt.auth.repository;

import app.ostigt.auth.domain.AppUser;
import app.ostigt.auth.repository.mapper.AppUserRowMapper;
import app.ostigt.common.sql.SqlFile;
import app.ostigt.common.sql.SqlTypes;
import java.util.Optional;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

@Repository
public class AppUserRepository {

    private static final String COUNT = SqlFile.load("user/count");
    private static final String FIND_BY_USERNAME = SqlFile.load("user/find-by-username");
    private static final String INSERT = SqlFile.load("user/insert");

    private final JdbcClient jdbc;
    private final AppUserRowMapper rowMapper = new AppUserRowMapper();

    public AppUserRepository(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    public long count() {
        return jdbc.sql(COUNT).query(Long.class).single();
    }

    /** Case-insensitive. */
    public Optional<AppUser> findByUsername(String username) {
        return jdbc.sql(FIND_BY_USERNAME)
                .param("username", username)
                .query(rowMapper)
                .optional();
    }

    public void insert(AppUser user) {
        jdbc.sql(INSERT)
                .param("id", user.id())
                .param("username", user.username())
                .param("passwordHash", user.passwordHash())
                .param("createdAt", SqlTypes.timestamp(user.createdAt()))
                .update();
    }
}
