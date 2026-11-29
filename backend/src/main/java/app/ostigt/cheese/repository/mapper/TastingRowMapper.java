package app.ostigt.cheese.repository.mapper;

import app.ostigt.cheese.domain.Tasting;
import app.ostigt.common.sql.SqlTypes;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.LocalDate;
import java.util.UUID;
import org.springframework.jdbc.core.RowMapper;

/** Maps a {@code tasting} row to {@link Tasting}. */
public class TastingRowMapper implements RowMapper<Tasting> {

    @Override
    public Tasting mapRow(ResultSet rs, int rowNum) throws SQLException {
        return new Tasting(
                rs.getObject("id", UUID.class),
                rs.getObject("cheese_id", UUID.class),
                rs.getObject("tasted_on", LocalDate.class),
                rs.getBigDecimal("rating"),
                rs.getString("notes"),
                rs.getBigDecimal("price"),
                rs.getString("where_bought"),
                SqlTypes.instant(rs, "created_at"));
    }
}
