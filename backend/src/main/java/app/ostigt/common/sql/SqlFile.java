package app.ostigt.common.sql;

import java.io.IOException;
import java.io.InputStream;
import java.io.UncheckedIOException;
import java.nio.charset.StandardCharsets;
import org.springframework.core.io.ClassPathResource;

/**
 * Loads a query from {@code src/main/resources/sql/<name>.sql}. Repositories load their queries into
 * static constants, so a missing or misnamed file fails at startup rather than on first use.
 */
public final class SqlFile {

    private SqlFile() {
    }

    public static String load(String name) {
        String path = "sql/" + name + ".sql";
        try (InputStream in = new ClassPathResource(path).getInputStream()) {
            return new String(in.readAllBytes(), StandardCharsets.UTF_8);
        } catch (IOException e) {
            throw new UncheckedIOException("Could not read SQL file " + path, e);
        }
    }
}
