package app.ostigt.auth.api.controller;

import app.ostigt.auth.api.dto.CsrfResponseDTO;
import app.ostigt.auth.api.dto.MeResponseDTO;
import app.ostigt.auth.config.SecurityConfig;
import app.ostigt.auth.domain.AppUserPrincipal;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Login and logout are handled by Spring Security (see {@link SecurityConfig}):
 * POST /api/auth/login (form fields username, password) and POST /api/auth/logout.
 */
@RestController
@RequestMapping("/api/auth")
public class AuthController {

    /** Touching the token makes Spring Security set the XSRF-TOKEN cookie. */
    @GetMapping("/csrf")
    public CsrfResponseDTO csrf(CsrfToken token) {
        token.getToken();
        return new CsrfResponseDTO(token.getHeaderName());
    }

    @GetMapping("/me")
    public MeResponseDTO me(@AuthenticationPrincipal AppUserPrincipal user) {
        return new MeResponseDTO(user.getUsername());
    }
}
