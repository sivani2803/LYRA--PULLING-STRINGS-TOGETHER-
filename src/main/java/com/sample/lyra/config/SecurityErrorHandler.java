package com.sample.lyra.config;

import java.io.IOException;
import java.time.Instant;
import java.util.Map;

import com.fasterxml.jackson.databind.ObjectMapper;

import com.sample.lyra.dto.ApiErrorResponse;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;

import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.AuthenticationException;

import org.springframework.security.web.AuthenticationEntryPoint;
import org.springframework.security.web.access.AccessDeniedHandler;

import org.springframework.security.oauth2.server.resource.web.BearerTokenAuthenticationEntryPoint;

import org.springframework.security.oauth2.server.resource.web.access.BearerTokenAccessDeniedHandler;

import org.springframework.stereotype.Component;

@Component
public class SecurityErrorHandler
        implements AuthenticationEntryPoint, AccessDeniedHandler {

    private final ObjectMapper objectMapper;

    private final BearerTokenAuthenticationEntryPoint entryPoint =
            new BearerTokenAuthenticationEntryPoint();

    private final BearerTokenAccessDeniedHandler deniedHandler =
            new BearerTokenAccessDeniedHandler();

    public SecurityErrorHandler(ObjectMapper objectMapper) {

        this.objectMapper = objectMapper;
    }

    // Handle invalid or missing JWT

    @Override
    public void commence(

            HttpServletRequest request,

            HttpServletResponse response,

            AuthenticationException exception)
            throws IOException {

        entryPoint.commence(request, response, exception);

        String message = response.getStatus() == 400

                ? "Invalid authentication request"

                : "Authentication required or session expired";

        writeError(request, response, message);
    }

    // Handle insufficient role permissions

    @Override
    public void handle(

            HttpServletRequest request,

            HttpServletResponse response,

            AccessDeniedException exception)
            throws IOException {

        deniedHandler.handle(request, response, exception);

        writeError(

                request,

                response,

                "You are not authorized to access this resource"
        );
    }

    private void writeError(

            HttpServletRequest request,

            HttpServletResponse response,

            String message)
            throws IOException {

        if (response.isCommitted()) {
            return;
        }

        response.setContentType(
                MediaType.APPLICATION_JSON_VALUE);

        response.setCharacterEncoding("UTF-8");

        HttpStatus status =
                HttpStatus.resolve(response.getStatus());

        ApiErrorResponse error = new ApiErrorResponse(

                Instant.now(),

                response.getStatus(),

                status == null
                        ? "Security Error"
                        : status.getReasonPhrase(),

                message,

                request.getRequestURI(),

                Map.of()
        );

        objectMapper.writeValue(
                response.getOutputStream(),
                error
        );
    }
}