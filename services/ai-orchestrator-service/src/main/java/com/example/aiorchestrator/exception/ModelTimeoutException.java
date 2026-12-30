package com.example.aiorchestrator.exception;

/**
 * Exception indicating that the AI model did not respond within the expected time frame.
 * <p>
 * This is mapped to HTTP 504 (Gateway Timeout) by {@link ModelTimeoutExceptionHandler}.
 */
public class ModelTimeoutException extends ServiceException {

    private static final String DEFAULT_ERROR_CODE = "MODEL_TIMEOUT";
    private static final String DEFAULT_MESSAGE = "The AI model timed out while processing the request.";

    public ModelTimeoutException() {
        super(DEFAULT_ERROR_CODE, DEFAULT_MESSAGE);
    }

    public ModelTimeoutException(String message) {
        super(DEFAULT_ERROR_CODE, message);
    }

    public ModelTimeoutException(String message, Throwable cause) {
        super(DEFAULT_ERROR_CODE, message, cause);
    }
}
