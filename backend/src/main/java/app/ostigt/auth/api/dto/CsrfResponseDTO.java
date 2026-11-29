package app.ostigt.auth.api.dto;

/** Tells the client which header to send the XSRF-TOKEN cookie value in. */
public record CsrfResponseDTO(String headerName) {
}
