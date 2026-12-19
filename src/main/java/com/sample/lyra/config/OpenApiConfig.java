package com.sample.lyra.config;

import java.util.List;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;

import org.springdoc.core.customizers.OpenApiCustomizer;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.PathItem;

import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.info.Contact;

import io.swagger.v3.oas.models.security.SecurityScheme;
import io.swagger.v3.oas.models.security.SecurityRequirement;

@Configuration
@ConditionalOnProperty(
        name = "springdoc.api-docs.enabled",
        havingValue = "true"
)
public class OpenApiConfig {

    private static final String SECURITY_SCHEME =
            "bearerAuth";

    @Bean
    public OpenAPI lyraOpenAPI() {

        return new OpenAPI()

                .info(new Info()

                        .title("LYRA REST API")

                        .version("1.0.0")

                        .description("""
                                LYRA is a disaster aid resource
                                coordination platform supporting
                                resource matching, allocation,
                                dispatch management, delivery
                                verification and role-based
                                AI assistance.
                                """)

                        .contact(new Contact()
                                .name("LYRA Development Team"))
                )

                .components(new Components()

                        .addSecuritySchemes(

                                SECURITY_SCHEME,

                                new SecurityScheme()

                                        .type(
                                                SecurityScheme.Type.HTTP)

                                        .scheme("bearer")

                                        .bearerFormat("JWT")
                        )
                );
    }

    @Bean
    public OpenApiCustomizer lyraSecurityCustomizer() {

        return openApi -> {

            if (openApi.getPaths() == null) {

                return;
            }

            openApi.getPaths().forEach((path, pathItem) ->

                    pathItem.readOperationsMap()
                            .forEach((method, operation) -> {

                                if (isPublicEndpoint(path, method)) {

                                    operation.setSecurity(List.of());

                                } else {

                                    operation.addSecurityItem(

                                            new SecurityRequirement()
                                                    .addList(SECURITY_SCHEME)
                                    );
                                }
                            })
            );
        };
    }

    private boolean isPublicEndpoint(

            String path,

            PathItem.HttpMethod method) {

        if (method == PathItem.HttpMethod.POST) {

            return path.equals("/api/auth/login")

                    || path.equals("/api/auth/register")

                    || path.equals("/api/auth/register-partner");
        }

        if (method == PathItem.HttpMethod.GET) {

            return path.equals(
                    "/api/reference/resource-categories")

                    || path.equals(
                    "/api/reference/service-areas");
        }

        return false;
    }
}