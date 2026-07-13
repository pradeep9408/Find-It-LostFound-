package com.project.lostfound.config;

import com.project.lostfound.security.CustomOAuth2UserService;
import com.project.lostfound.security.CustomUserDetailsService;
import com.project.lostfound.security.JwtAuthenticationFilter;
import com.project.lostfound.security.OAuth2AuthenticationFailureHandler;
import com.project.lostfound.security.OAuth2AuthenticationSuccessHandler;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.AuthenticationProvider;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfigurationSource;

@Configuration
@EnableWebSecurity
@RequiredArgsConstructor
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthFilter;
    private final CustomUserDetailsService userDetailsService;
    private final CustomOAuth2UserService customOAuth2UserService;
    private final OAuth2AuthenticationSuccessHandler oAuth2SuccessHandler;
    private final OAuth2AuthenticationFailureHandler oAuth2FailureHandler;
    private final CorsConfigurationSource corsConfigurationSource;

    // Define the PasswordEncoder bean to encrypt and match passwords using BCrypt algorithm
    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    // Set up AuthenticationProvider which checks user details and password during login
    @Bean
    public AuthenticationProvider authenticationProvider() {
        DaoAuthenticationProvider authProvider = new DaoAuthenticationProvider();
        authProvider.setUserDetailsService(userDetailsService); // Load user from database
        authProvider.setPasswordEncoder(passwordEncoder()); // Match passwords using BCrypt encoder
        return authProvider;
    }

    // Expose AuthenticationManager bean so that login logic can use it to verify credentials
    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration config) throws Exception {
        return config.getAuthenticationManager();
    }

    // Main security configuration mapping public/private endpoints and filters
    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
                // Enable CORS with our custom configuration
                .cors(cors -> cors.configurationSource(corsConfigurationSource))

                // Disable CSRF – we use stateless JWT tokens, not cookies
                .csrf(csrf -> csrf.disable())

                // Configure endpoint authorization rules
                .authorizeHttpRequests(auth -> auth
                        // Public endpoints – no token required
                        .requestMatchers(
                                "/api/auth/register",
                                "/api/auth/login",
                                "/error",
                                "/swagger-ui/**",
                                "/v3/api-docs/**",
                                "/swagger-ui.html",
                                // Spring Security OAuth2 endpoints
                                "/oauth2/authorization/**",
                                "/login/oauth2/**",
                                // Frontend React route — permit so Spring doesn't intercept it
                                "/oauth2/callback"
                        ).permitAll()

                        // ADMIN-only endpoints
                        .requestMatchers(
                                "/api/auth/admins",
                                "/api/auth/users",
                                "/api/auth/admin/register",
                                "/api/test/admin",
                                "/api/claims/*/approve",
                                "/api/claims/*/reject",
                                "/api/admin/**"
                        ).hasRole("ADMIN")

                        // USER or ADMIN endpoints
                        .requestMatchers(
                                "/api/test/user",
                                "/api/claims",
                                "/api/claims/*"
                        ).hasAnyRole("USER", "ADMIN")

                        // Everything else requires authentication
                        .anyRequest().authenticated()
                )

                // OAuth2 login – Spring Security handles:
                //   GET /oauth2/authorization/google  → redirects to Google
                //   GET /login/oauth2/code/google     → exchanges code for tokens, calls our user service
                .oauth2Login(oauth2 -> oauth2
                        .userInfoEndpoint(userInfo -> userInfo
                                .oidcUserService(customOAuth2UserService)  // Google uses OIDC
                        )
                        .successHandler(oAuth2SuccessHandler)
                        .failureHandler(oAuth2FailureHandler)
                )

                // Allow sessions only for the OAuth2 state/code flow;
                // regular API calls remain stateless via JWT.
                .sessionManagement(session -> session
                        .sessionCreationPolicy(SessionCreationPolicy.IF_REQUIRED)
                )

                // Wire our custom DaoAuthenticationProvider
                .authenticationProvider(authenticationProvider())

                // JWT filter runs before Spring's UsernamePasswordAuthenticationFilter
                .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }
}
