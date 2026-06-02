package com.movieapp.exception;

public class TmdbApiException extends RuntimeException {
    private final int statusCode;

    public TmdbApiException(String message, int statusCode) {
        super(message);
        this.statusCode = statusCode;
    }

    public TmdbApiException(String message, Throwable cause) {
        super(message, cause);
        this.statusCode = 500;
    }

    public int getStatusCode() { return statusCode; }
}