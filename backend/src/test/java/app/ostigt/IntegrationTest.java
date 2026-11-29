package app.ostigt;

import app.ostigt.auth.domain.AppUser;
import app.ostigt.auth.domain.AppUserPrincipal;
import app.ostigt.auth.repository.AppUserRepository;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest(properties = {
        "ostigt.admin.username=" + IntegrationTest.ADMIN_USERNAME,
        "ostigt.admin.password=" + IntegrationTest.ADMIN_PASSWORD,
        "ostigt.cors.allowed-origins=" + IntegrationTest.FRONTEND_ORIGIN
})
@AutoConfigureMockMvc
@Import(TestcontainersConfiguration.class)
public abstract class IntegrationTest {

    protected static final String ADMIN_USERNAME = "admin";
    protected static final String ADMIN_PASSWORD = "admin-test-password";
    protected static final String FRONTEND_ORIGIN = "https://frontend.example";

    @Autowired
    protected MockMvc mvc;

    @Autowired
    private AppUserRepository users;

    @Autowired
    private PasswordEncoder passwordEncoder;

    /** A fresh user per test keeps tests independent without truncating tables. */
    protected AppUserPrincipal newUser() {
        AppUser user = AppUser.create("user-" + UUID.randomUUID(), passwordEncoder.encode("pw"));
        users.insert(user);
        return AppUserPrincipal.from(user);
    }
}
