package com.packsharp.backend.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI packsharpOpenApi() {
        return new OpenAPI()
                .info(new Info()
                        .title("Packsharp Backend API")
                        .description("Documentation de l'API marketplace musicale")
                        .version("v1")
                        .contact(new Contact().name("Packsharp")));
    }
}
