package app.ostigt.auth.service;

import app.ostigt.auth.domain.AppUser;
import app.ostigt.auth.repository.AppUserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;

/** Creates the first user from OSTIGT_ADMIN_USERNAME / OSTIGT_ADMIN_PASSWORD when no users exist yet. */
@Component
public class AdminUserSeeder implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(AdminUserSeeder.class);

    private final AppUserRepository users;
    private final PasswordEncoder passwordEncoder;
    private final String username;
    private final String password;

    public AdminUserSeeder(
            AppUserRepository users,
            PasswordEncoder passwordEncoder,
            @Value("${ostigt.admin.username:}") String username,
            @Value("${ostigt.admin.password:}") String password) {
        this.users = users;
        this.passwordEncoder = passwordEncoder;
        this.username = username;
        this.password = password;
    }

    @Override
    public void run(ApplicationArguments args) {
        if (users.count() > 0) {
            return;
        }
        if (!StringUtils.hasText(username) || !StringUtils.hasText(password)) {
            throw new IllegalStateException(
                    "No users exist. Set OSTIGT_ADMIN_USERNAME and OSTIGT_ADMIN_PASSWORD to create the first user.");
        }
        users.insert(AppUser.create(username.trim(), passwordEncoder.encode(password)));
        log.info("Created initial user '{}'", username.trim());
    }
}
