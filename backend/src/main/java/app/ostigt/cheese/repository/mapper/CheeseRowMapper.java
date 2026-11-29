package app.ostigt.cheese.repository.mapper;

import app.ostigt.cheese.domain.Cheese;
import app.ostigt.cheese.domain.Milk;
import app.ostigt.common.sql.SqlTypes;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.Set;
import java.util.UUID;
import org.springframework.jdbc.core.RowMapper;

/** Maps a {@code cheese} row to {@link Cheese}. Types live in another table and are added by the repository. */
public class CheeseRowMapper implements RowMapper<Cheese> {

    @Override
    public Cheese mapRow(ResultSet rs, int rowNum) throws SQLException {
        String milk = rs.getString("milk");
        return new Cheese(
                rs.getObject("id", UUID.class),
                rs.getObject("owner_id", UUID.class),
                rs.getString("name"),
                rs.getString("producer"),
                rs.getString("origin"),
                milk == null ? null : Milk.valueOf(milk),
                rs.getObject("age_months", Integer.class),
                rs.getObject("would_buy_again", Boolean.class),
                Set.of(),
                SqlTypes.instant(rs, "created_at"),
                SqlTypes.instant(rs, "updated_at"));
    }
}
