package app.ostigt.auth.repository.mapper;

import app.ostigt.auth.domain.AppUser;
import app.ostigt.common.sql.SqlTypes;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.UUID;
import org.springframework.jdbc.core.RowMapper;

/** Maps an {@code app_user} row to {@link AppUser}. */
public class AppUserRowMapper implements RowMapper<AppUser> {

    @Override
    public AppUser mapRow(ResultSet rs, int rowNum) throws SQLException {
        return new AppUser(
                rs.getObject("id", UUID.class),
                rs.getString("username"),
                rs.getString("password_hash"),
                SqlTypes.instant(rs, "created_at"));
    }
}
