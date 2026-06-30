package com.project.lostfound.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

@Component
@RequiredArgsConstructor
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final JwtService jwtService;
    private final CustomUserDetailsService userDetailsService;

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain
    ) throws ServletException, IOException {

        String requestURI = request.getRequestURI();
        System.out.println("--> JWT Filter checking request: " + requestURI);

        // Step 1: Get the Authorization header from the request
        String authHeader = request.getHeader("Authorization");

        // If there is no Authorization header, or it doesn't start with "Bearer ",
        // we just move to the next filter without doing anything.
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            System.out.println("  [JWT Filter] No Bearer token found in header for: " + requestURI);
            filterChain.doFilter(request, response);
            return;
        }

        // Step 2: Extract the actual JWT token (skipping "Bearer " which is 7 characters)
        String jwt = authHeader.substring(7);
        System.out.println("  [JWT Filter] Extracted Token: " + jwt);

        try {
            // Step 3: Extract the username (which is email in our app) from the token
            String userEmail = jwtService.extractUsername(jwt);
            System.out.println("  [JWT Filter] Extracted Email: " + userEmail);

            // Step 4: If email is found and the user is not already authenticated in this session
            if (userEmail != null && SecurityContextHolder.getContext().getAuthentication() == null) {
                
                // Fetch user details from the database
                UserDetails userDetails = this.userDetailsService.loadUserByUsername(userEmail);
                System.out.println("  [JWT Filter] Loaded User: " + userDetails.getUsername() + " with roles: " + userDetails.getAuthorities());
                
                // Step 5: Validate if the token is valid (belongs to user and is not expired)
                boolean isValid = jwtService.isTokenValid(jwt, userDetails);
                System.out.println("  [JWT Filter] Is Token Valid: " + isValid);

                if (isValid) {
                    // Create an authentication token for Spring Security
                    UsernamePasswordAuthenticationToken authToken = new UsernamePasswordAuthenticationToken(
                            userDetails,
                            null, // credentials (password) are not needed since we already authenticated via JWT
                            userDetails.getAuthorities() // user roles/permissions
                    );
                    
                    // Add request details (like IP address, session ID) to authentication token
                    authToken.setDetails(
                            new WebAuthenticationDetailsSource().buildDetails(request)
                    );
                    
                    // Save the authentication inside SecurityContext to mark the user as logged in
                    SecurityContextHolder.getContext().setAuthentication(authToken);
                    System.out.println("  [JWT Filter] Successfully set authentication in SecurityContext for: " + userEmail);
                }
            }
        } catch (Exception e) {
            System.out.println("  [JWT Filter] Error parsing token: " + e.getMessage());
        }

        // Step 6: Continue the filter chain to reach the controller or next filter
        filterChain.doFilter(request, response);
    }
}


