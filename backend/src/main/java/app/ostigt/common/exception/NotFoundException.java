package app.ostigt.common.exception;

import org.springframework.http.HttpStatus;
import org.springframework.web.ErrorResponseException;

/** Rendered as a 404 ProblemDetail. Also used for resources owned by another user. */
public class NotFoundException extends ErrorResponseException {

    public NotFoundException(String what) {
        super(HttpStatus.NOT_FOUND);
        getBody().setDetail(what + " not found");
    }
}
