package com.example.aiorchestrator.exception;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

/**
 * Global exception handler for streaming endpoints.
 * <p>
 * Handles exceptions that occur while producing Server‑Sent Events (SSE).
 * The handler converts exceptions into a consistent {@link ErrorResponse}
 * payload that can be consumed by the frontend.
 * </p>
 */
@RestControllerAdvice
public class StreamingExceptionHandler {

    private final StreamingErrorResponseBuilder errorResponseBuilder = new StreamingErrorResponseBuilder();

    /**
     * Handles generic {@link RuntimeException}s thrown during streaming.
     */
    @ExceptionHandler(RuntimeException.class)
    public ResponseEntity<ErrorResponse> handleRuntimeException(RuntimeException ex) {
        ErrorResponse error = errorResponseBuilder
                .withMessage("An unexpected error occurred during streaming.")
                .withDetail(ex.getMessage())
                .build();
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
    }

    /**
     * Handles {@link IllegalArgumentException}s that indicate a bad request from the client.
     * <p>
     * Previously this exception bubbled up as a 500 error, which was misleading for callers.
     * The fix maps it to a 400 Bad Request response with a clear error payload.
     * </p>
     */
    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<ErrorResponse> handleIllegalArgumentException(IllegalArgumentException ex) {
        ErrorResponse error = errorResponseBuilder
                .withMessage("Invalid request parameters.")
                .withDetail(ex.getMessage())
                .build();
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(error);
    }
}
