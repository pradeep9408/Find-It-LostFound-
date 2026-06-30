package com.project.lostfound.config;

import com.project.lostfound.security.CustomUserDetailsService;
import com.project.lostfound.security.JwtAuthenticationFilter;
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

@Configuration
@EnableWebSecurity
@RequiredArgsConstructor
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthFilter;
    private final CustomUserDetailsService userDetailsService;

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
                // Disable Cross-Site Request Forgery (CSRF) protection since we are using JWT tokens
                .csrf(csrf -> csrf.disable())

                // Configure endpoint authorization rules (who can access what)
                .authorizeHttpRequests(auth -> auth
                        // Allow anyone to access registration, login, error, and Swagger documentation endpoints
                        .requestMatchers(
                                "/api/auth/register", 
                                "/api/auth/login", 
                                "/api/auth/admin/register", 
                                "/error",
                                "/swagger-ui/**",
                                "/v3/api-docs/**",
                                "/swagger-ui.html"
                        ).permitAll()

                        // Endpoints that require ADMIN role
                        .requestMatchers(
                                "/api/auth/admins", 
                                "/api/auth/users", 
                                "/api/test/admin",
                                "/api/claims/{id}/approve",
                                "/api/claims/{id}/reject",
                                "/api/admin/**"
                        ).hasRole("ADMIN")

                        // Endpoints that require USER or ADMIN role
                        .requestMatchers(
                                "/api/test/user",
                                "/api/claims"
                        ).hasAnyRole("USER", "ADMIN")

                        // All other API endpoints must be authenticated
                        .anyRequest().authenticated()
                )

                // Make the session stateless because REST APIs do not keep session state (we use JWT instead)
                .sessionManagement(session -> session
                        .sessionCreationPolicy(SessionCreationPolicy.STATELESS)
                )

                // Link our custom AuthenticationProvider
                .authenticationProvider(authenticationProvider())

                // Add our custom JWT filter BEFORE the standard Spring Security username-password filter
                .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }
}