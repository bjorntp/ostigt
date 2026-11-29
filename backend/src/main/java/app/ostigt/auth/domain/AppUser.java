package app.ostigt.auth.domain;

import java.time.Instant;
import java.util.UUID;

public record AppUser(UUID id, String username, String passwordHash, Instant createdAt) {

    public static AppUser create(String username, String passwordHash) {
        return new AppUser(UUID.randomUUID(), username, passwordHash, Instant.now());
    }
}
