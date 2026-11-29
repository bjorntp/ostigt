package app.ostigt.auth;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.options;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import app.ostigt.IntegrationTest;
import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.Test;

class AuthIntegrationTest extends IntegrationTest {

    @Test
    void anonymousRequestsGet401() throws Exception {
        mvc.perform(get("/api/cheeses")).andExpect(status().isUnauthorized());
        mvc.perform(get("/api/auth/me")).andExpect(status().isUnauthorized());
    }

    @Test
    void corsPreflightAllowsTheFrontendWithAnyRequestHeaders() throws Exception {
        mvc.perform(options("/api/auth/me")
                        .header("Origin", FRONTEND_ORIGIN)
                        .header("Access-Control-Request-Method", "GET")
                        .header("Access-Control-Request-Headers", "x-xsrf-token, x-requested-with"))
                .andExpect(status().isOk())
                .andExpect(header().string("Access-Control-Allow-Origin", FRONTEND_ORIGIN))
                .andExpect(header().string("Access-Control-Allow-Credentials", "true"));
    }

    @Test
    void corsPreflightRejectsOtherOrigins() throws Exception {
        mvc.perform(options("/api/auth/me")
                        .header("Origin", "http://evil.example")
                        .header("Access-Control-Request-Method", "GET"))
                .andExpect(status().isForbidden());
    }

    @Test
    void healthIsPublic() throws Exception {
        mvc.perform(get("/actuator/health")).andExpect(status().isOk());
    }

    // MockMvc swaps the CSRF cookie repository for a test double, so the XSRF-TOKEN cookie itself
    // (and the session cookie's HttpOnly/SameSite flags) are only observable against a real server.
    @Test
    void csrfEndpointIsPublicAndNamesTheHeader() throws Exception {
        mvc.perform(get("/api/auth/csrf"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.headerName").isNotEmpty());
    }

    @Test
    void loginRequiresCsrfToken() throws Exception {
        mvc.perform(post("/api/auth/login").param("username", ADMIN_USERNAME).param("password", ADMIN_PASSWORD))
                .andExpect(status().isForbidden());
    }

    @Test
    void wrongPasswordIsRejected() throws Exception {
        mvc.perform(post("/api/auth/login").with(csrf()).param("username", ADMIN_USERNAME).param("password", "nope"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void seededAdminCanLogInAndOut() throws Exception {
        Cookie session = mvc.perform(post("/api/auth/login").with(csrf())
                        .param("username", ADMIN_USERNAME).param("password", ADMIN_PASSWORD))
                .andExpect(status().isNoContent())
                .andReturn().getResponse().getCookie("SESSION");
        assertThat(session).isNotNull();

        mvc.perform(get("/api/auth/me").cookie(session))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.username").value(ADMIN_USERNAME));
        mvc.perform(get("/api/cheeses").cookie(session)).andExpect(status().isOk());

        mvc.perform(post("/api/auth/logout").with(csrf()).cookie(session)).andExpect(status().isNoContent());
        mvc.perform(get("/api/auth/me").cookie(session)).andExpect(status().isUnauthorized());
    }
}
