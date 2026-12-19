package com.sample.lyra.config;

import java.util.Base64;

import javax.crypto.SecretKey;
import javax.crypto.spec.SecretKeySpec;

import jakarta.servlet.DispatcherType;

import org.springframework.security.config.Customizer;
import com.nimbusds.jose.jwk.source.ImmutableSecret;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;

import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.ProviderManager;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;

import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;

import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

import org.springframework.security.oauth2.core.OAuth2AuthenticationException;
import org.springframework.security.oauth2.core.OAuth2Error;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;

import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtValidators;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;
import org.springframework.security.oauth2.jwt.NimbusJwtEncoder;

import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;

import org.springframework.security.web.SecurityFilterChain;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity
public class SecurityConfig {

    // 1. Password encoding

    @Bean
    public PasswordEncoder passwordEncoder() {

        return new BCryptPasswordEncoder();
    }

    // 2. Authentication Manager

    @Bean
    public AuthenticationManager authenticationManager(

            UserDetailsService userDetailsService,

            PasswordEncoder passwordEncoder) {

        DaoAuthenticationProvider provider =
                new DaoAuthenticationProvider(userDetailsService);

        provider.setPasswordEncoder(passwordEncoder);

        return new ProviderManager(provider);
    }

    // 3. JWT Secret Key

    @Bean
    public SecretKey jwtSecretKey(

            @Value("${app.jwt.secret}")
            String secret) {

        byte[] decodedKey =
                Base64.getDecoder().decode(secret);

        if (decodedKey.length < 32) {

            throw new IllegalArgumentException(
                    "JWT secret must be at least 256 bits"
            );
        }

        return new SecretKeySpec(
                decodedKey,
                "HmacSHA256"
        );
    }

    // 4. JWT Encoder

    @Bean
    public JwtEncoder jwtEncoder(
            SecretKey secretKey) {

        return new NimbusJwtEncoder(
                new ImmutableSecret<>(secretKey)
        );
    }

    // 5. JWT Decoder

    @Bean
    public JwtDecoder jwtDecoder(

            SecretKey secretKey,

            @Value("${app.jwt.issuer}")
            String issuer) {

        NimbusJwtDecoder decoder =
                NimbusJwtDecoder.withSecretKey(secretKey)

                        .macAlgorithm(MacAlgorithm.HS256)

                        .build();

        decoder.setJwtValidator(
                JwtValidators.createDefaultWithIssuer(issuer)
        );

        return decoder;
    }

    // 6. Security Filter Chain

    @Bean
    public SecurityFilterChain securityFilterChain(

            HttpSecurity http,

            UserDetailsService userDetailsService,

            JwtDecoder jwtDecoder,

            SecurityErrorHandler securityErrorHandler)

            throws Exception {

    	http

        // Enable CORS for React frontend

        .cors(Customizer.withDefaults())

        // Disable session-based authentication

        .csrf(AbstractHttpConfigurer::disable)

        .formLogin(AbstractHttpConfigurer::disable)

        .httpBasic(AbstractHttpConfigurer::disable)

            // Stateless JWT authentication

            .sessionManagement(session -> session

                    .sessionCreationPolicy(
                            SessionCreationPolicy.STATELESS)
            )

            // Global security exception handling

            .exceptionHandling(exception -> exception

                    .authenticationEntryPoint(securityErrorHandler)

                    .accessDeniedHandler(securityErrorHandler)
            )

            // API authorization rules

            .authorizeHttpRequests(auth -> auth

                    // Allow internal error dispatches

                    .dispatcherTypeMatchers(
                            DispatcherType.ERROR
                    ).permitAll()

                    // Public health endpoint
                 // API documentation - Administrator only

                    .requestMatchers(
                        HttpMethod.GET,
                        "/v3/api-docs",
                        "/v3/api-docs/**"
                    ).hasRole("ADMIN")

                    .requestMatchers(
                            HttpMethod.GET,
                            "/actuator/health"
                    ).permitAll()

                    // Public authentication endpoints

                    .requestMatchers(

                            HttpMethod.POST,

                            "/api/auth/login",

                            "/api/auth/register",

                            "/api/auth/register-partner"

                    ).permitAll()

                    // Public reference data

                    .requestMatchers(

                            HttpMethod.GET,

                            "/api/reference/resource-categories",

                            "/api/reference/service-areas"

                    ).permitAll()

                    // Administrator endpoints

                    .requestMatchers("/api/admin/**")

                    .hasRole("ADMIN")

                    // Partner endpoints

                    .requestMatchers("/api/partner/**")

                    .hasRole("PARTNER")

                    // Coordinator endpoints

                    .requestMatchers("/api/coordinator/**")

                    .hasRole("COORDINATOR")

                    // Volunteer endpoints

                    .requestMatchers("/api/volunteer/**")

                    .hasRole("VOLUNTEER")

                    // Shared authenticated endpoints

                    .requestMatchers(

                            "/api/auth/me",

                            "/api/notifications/**",

                            "/api/ai/**"

                    ).authenticated()

                    // View aid need reports

                    .requestMatchers(

                            HttpMethod.GET,

                            "/api/needs/*/reports"

                    ).hasAnyRole(

                            "ADMIN",

                            "COORDINATOR",

                            "PARTNER",

                            "VOLUNTEER"
                    )

                    // Submit aid need reports

                    .requestMatchers(

                            HttpMethod.POST,

                            "/api/needs/*/reports"

                    ).hasAnyRole(

                            "COORDINATOR",

                            "PARTNER",

                            "VOLUNTEER"
                    )

                    // Deny all unspecified endpoints

                    .anyRequest().denyAll()
            )

            // JWT authentication and security error handling

            .oauth2ResourceServer(oauth2 -> oauth2

                    .authenticationEntryPoint(
                            securityErrorHandler)

                    .accessDeniedHandler(
                            securityErrorHandler)

                    .jwt(jwt -> jwt

                            .decoder(jwtDecoder)

                            .jwtAuthenticationConverter(token -> {

                                String subject =
                                        token.getSubject();

                                if (subject == null
                                        || subject.isBlank()) {

                                    throw new OAuth2AuthenticationException(
                                            new OAuth2Error(
                                                    "invalid_token")
                                    );
                                }

                                UserDetails user;

                                try {

                                    user = userDetailsService
                                            .loadUserByUsername(subject);

                                } catch (UsernameNotFoundException ex) {

                                    throw new OAuth2AuthenticationException(
                                            new OAuth2Error(
                                                    "invalid_token")
                                    );
                                }

                                // Check current account status

                                if (!user.isEnabled()

                                        || !user.isAccountNonLocked()

                                        || !user.isAccountNonExpired()

                                        || !user.isCredentialsNonExpired()) {

                                    throw new OAuth2AuthenticationException(
                                            new OAuth2Error(
                                                    "invalid_token")
                                    );
                                }

                                // Use current database authorities

                                return new JwtAuthenticationToken(

                                        token,

                                        user.getAuthorities(),

                                        user.getUsername()
                                );
                            })
                    )
            );
    	// Swagger API documentation endpoints

        return http.build();
    }
}