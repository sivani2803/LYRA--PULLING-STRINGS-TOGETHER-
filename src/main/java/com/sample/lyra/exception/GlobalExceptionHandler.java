package com.sample.lyra.exception;

import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;

import com.sample.lyra.dto.ApiErrorResponse;

import jakarta.validation.ConstraintViolationException;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import org.springframework.dao.DataIntegrityViolationException;

import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.ResponseEntity;

import org.springframework.http.converter.HttpMessageNotReadableException;

import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.AuthenticationException;

import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import org.springframework.web.context.request.WebRequest;
import org.springframework.web.context.request.ServletWebRequest;

import org.springframework.web.server.ResponseStatusException;

import org.springframework.web.servlet.mvc.method.annotation.ResponseEntityExceptionHandler;

@RestControllerAdvice
public class GlobalExceptionHandler
        extends ResponseEntityExceptionHandler {

    private static final Logger LOGGER =
            LoggerFactory.getLogger(GlobalExceptionHandler.class);

    // Handle standard Spring MVC and application errors

    @Override
    protected ResponseEntity<Object> handleExceptionInternal(

            Exception ex,

            Object body,

            HttpHeaders headers,

            HttpStatusCode status,

            WebRequest request) {

        Map<String, String> fieldErrors =
                new LinkedHashMap<>();

        String message = status.is5xxServerError()

                ? "An unexpected service error occurred"

                : "The request could not be processed";

        // Handle DTO validation errors

        if (ex instanceof MethodArgumentNotValidException validation) {

            validation.getBindingResult()
                    .getFieldErrors()
                    .forEach(error -> fieldErrors.putIfAbsent(

                            error.getField(),

                            error.getDefaultMessage() != null

                                    ? error.getDefaultMessage()

                                    : "Invalid value"
                    ));

            message = "Request validation failed";
        }

        // Handle invalid JSON request body

        else if (ex instanceof HttpMessageNotReadableException) {

            message = "Invalid JSON or unsupported field value";
        }

        // Handle errors explicitly raised by our services

        else if (ex instanceof ResponseStatusException exception

                && status.is4xxClientError()

                && exception.getReason() != null) {

            message = exception.getReason();
        }

        ApiErrorResponse response = buildError(

                status,

                message,

                request,

                fieldErrors
        );

        return super.handleExceptionInternal(

                ex,

                response,

                headers,

                status,

                request
        );
    }

    // Authentication failure

    @ExceptionHandler(AuthenticationException.class)
    public ResponseEntity<ApiErrorResponse> handleAuthentication(

            AuthenticationException ex,

            WebRequest request) {

        return ResponseEntity.status(HttpStatus.UNAUTHORIZED)

                .body(buildError(

                        HttpStatus.UNAUTHORIZED,

                        "Invalid credentials or authentication required",

                        request,

                        Map.of()
                ));
    }

    // Permission denied

    @ExceptionHandler(AccessDeniedException.class)
    public ResponseEntity<ApiErrorResponse> handleAccessDenied(

            AccessDeniedException ex,

            WebRequest request) {

        return ResponseEntity.status(HttpStatus.FORBIDDEN)

                .body(buildError(

                        HttpStatus.FORBIDDEN,

                        "You do not have permission to perform this action",

                        request,

                        Map.of()
                ));
    }

    // Constraint validation errors

    @ExceptionHandler(ConstraintViolationException.class)
    public ResponseEntity<ApiErrorResponse> handleConstraintViolation(

            ConstraintViolationException ex,

            WebRequest request) {

        return ResponseEntity.status(HttpStatus.BAD_REQUEST)

                .body(buildError(

                        HttpStatus.BAD_REQUEST,

                        "Request constraints were not satisfied",

                        request,

                        Map.of()
                ));
    }

    // Database constraint violations

    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<ApiErrorResponse> handleDataIntegrity(

            DataIntegrityViolationException ex,

            WebRequest request) {

        return ResponseEntity.status(HttpStatus.CONFLICT)

                .body(buildError(

                        HttpStatus.CONFLICT,

                        "The request conflicts with existing database records",

                        request,

                        Map.of()
                ));
    }

    // Unexpected exceptions

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ApiErrorResponse> handleUnexpectedException(

            Exception ex,

            WebRequest request) {

        LOGGER.error(

                "Unexpected LYRA exception: {}",

                ex.getClass().getSimpleName()
        );

        return ResponseEntity.status(

                        HttpStatus.INTERNAL_SERVER_ERROR)

                .body(buildError(

                        HttpStatus.INTERNAL_SERVER_ERROR,

                        "Something went wrong. Please try again later",

                        request,

                        Map.of()
                ));
    }

    // Common error response builder

    private ApiErrorResponse buildError(

            HttpStatusCode status,

            String message,

            WebRequest request,

            Map<String, String> fieldErrors) {

        String path = "";

        if (request instanceof ServletWebRequest servletRequest) {

            path = servletRequest.getRequest().getRequestURI();
        }

        HttpStatus httpStatus =
                HttpStatus.resolve(status.value());

        String error = httpStatus == null

                ? "HTTP Error"

                : httpStatus.getReasonPhrase();

        return new ApiErrorResponse(

                Instant.now(),

                status.value(),

                error,

                message,

                path,

                fieldErrors
        );
    }
}