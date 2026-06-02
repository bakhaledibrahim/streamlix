package com.movieapp.config;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.info.License;
import io.swagger.v3.oas.models.security.SecurityRequirement;
import io.swagger.v3.oas.models.security.SecurityScheme;
import io.swagger.v3.oas.models.servers.Server;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.List;

@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI customOpenAPI() {
        final String securitySchemeName = "bearerAuth";

        return new OpenAPI()
                .info(new Info()
                        .title("Movie Streaming Platform API")
                        .description("Enterprise-grade REST API for Movie & TV Series Streaming Discovery Platform. " +
                                "This API provides comprehensive access to movies, TV series, people, and user management features. " +
                                "It integrates with TMDb to provide rich media metadata and supports user favorites, " +
                                "watchlists, ratings, reviews, and personalized recommendations.")
                        .version("1.0.0")
                        .contact(new Contact()
                                .name("API Support")
                                .email("support@movieapp.com")
                                .url("https://movieapp.com"))
                        .license(new License()
                                .name("Apache 2.0")
                                .url("https://www.apache.org/licenses/LICENSE-2.0")))
                .servers(List.of(
                        new Server().url("http://localhost:8080/api/v1").description("Local Development"),
                        new Server().url("https://api.movieapp.com/api/v1").description("Production")))
                .addSecurityItem(new SecurityRequirement().addList(securitySchemeName))
                .components(new Components()
                        .addSecuritySchemes(securitySchemeName, new SecurityScheme()
                                .name(securitySchemeName)
                                .type(SecurityScheme.Type.HTTP)
                                .scheme("bearer")
                                .bearerFormat("JWT")
                                .description("Provide a valid JWT access token")));
    }
}