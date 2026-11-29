package app.ostigt.auth.domain;

import java.util.Collection;
import java.util.List;
import java.util.UUID;
import org.springframework.security.core.CredentialsContainer;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

/**
 * Authenticated user stored in the session. Carries the user id so data can be scoped per owner.
 */
public class AppUserPrincipal implements UserDetails, CredentialsContainer {

    private final UUID id;
    private final String username;
    private String password;

    public AppUserPrincipal(UUID id, String username, String password) {
        this.id = id;
        this.username = username;
        this.password = password;
    }

    public static AppUserPrincipal from(AppUser user) {
        return new AppUserPrincipal(user.id(), user.username(), user.passwordHash());
    }

    public UUID getId() {
        return id;
    }

    @Override
    public String getUsername() {
        return username;
    }

    @Override
    public String getPassword() {
        return password;
    }

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        return List.of();
    }

    @Override
    public void eraseCredentials() {
        password = null;
    }
}
