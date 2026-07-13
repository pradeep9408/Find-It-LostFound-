package com.project.lostfound.config;

import io.swagger.v3.oas.annotations.OpenAPIDefinition;
import io.swagger.v3.oas.annotations.enums.SecuritySchemeIn;
import io.swagger.v3.oas.annotations.enums.SecuritySchemeType;
import io.swagger.v3.oas.annotations.info.Contact;
import io.swagger.v3.oas.annotations.info.Info;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.security.SecurityScheme;
import io.swagger.v3.oas.annotations.servers.Server;
import org.springframework.context.annotation.Configuration;

@Configuration
@OpenAPIDefinition(
        info = @Info(
                title = "Campus Lost & Found Platform API",
                version = "1.0.0",
                description = """
                        REST API for the Campus Lost & Found Management Platform.
                        
                        **Authentication:**
                        1. Use `POST /api/auth/login` to obtain a JWT token.
                        2. Click the **Authorize** button (🔒) at the top of this page.
                        3. Enter: `Bearer <your_token>` and click **Authorize**.
                        4. All protected endpoints will now include your token automatically.
                        
                        **Roles:**
                        - `USER` — Can report lost/found items and submit claims.
                        - `ADMIN` — Can do everything a USER can, plus manage users and approve/reject claims.
                        """,
                contact = @Contact(
                        name = "Campus Lost & Found Support",
                        email = "support@campus.edu"
                )
        ),
        servers = {
                @Server(url = "http://localhost:8080", description = "Local Development / Docker Backend (direct)"),
                @Server(url = "http://localhost:3000", description = "Docker via Nginx (use /api/* paths)")
        },
        security = @SecurityRequirement(name = "bearerAuth")
)
@SecurityScheme(
        name = "bearerAuth",
        description = "JWT Bearer token. Obtain from POST /api/auth/login, then enter: Bearer <token>",
        scheme = "bearer",
        type = SecuritySchemeType.HTTP,
        bearerFormat = "JWT",
        in = SecuritySchemeIn.HEADER
)
public class SwaggerConfig {
    // Configuration is fully handled by annotations above.
    // Swagger UI: http://localhost:8080/swagger-ui/index.html
}
