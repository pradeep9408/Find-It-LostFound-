package com.project.lostfound.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.util.Date;
import java.util.HashMap;
import java.util.Map;
import java.util.function.Function;

@Service
public class JwtService {

    // A secret key used to sign and verify JWT tokens. 
    // In a real production app, this should be kept in application.properties or environment variables.
    private static final String SECRET_KEY =
            "mysecretkeymysecretkeymysecretkey123456";

    // Convert the plain string secret key into a cryptographic key object that JJWT library needs
    private final SecretKey key =
            Keys.hmacShaKeyFor(
                    SECRET_KEY.getBytes()
            );

    // Method to extract the username (email) from the JWT token
    public String extractUsername(String token) {
        return extractClaim(token, Claims::getSubject);
    }

    // A generic helper method to extract any single claim (like expiration date, username, etc.) from the token
    public <T> T extractClaim(String token, Function<Claims, T> claimsResolver) {
        final Claims claims = extractAllClaims(token);
        return claimsResolver.apply(claims);
    }

    // Generate a simple JWT token using UserDetails
    public String generateToken(UserDetails userDetails) {
        return generateToken(new HashMap<>(), userDetails);
    }

    // Generate a JWT token with extra custom claims (like user roles, if we want to add any)
    public String generateToken(Map<String, Object> extraClaims, UserDetails userDetails) {
        return Jwts.builder()
                .claims(extraClaims) // Set custom claims
                .subject(userDetails.getUsername()) // Subject is the user's email
                .issuedAt(new Date(System.currentTimeMillis())) // Token creation time
                .expiration(new Date(System.currentTimeMillis() + 1000 * 60 * 60 * 10)) // Expires in 10 hours
                .signWith(key) // Sign the token with our secret key
                .compact(); // Build the final string token
      }

    // Overloaded method to generate token directly from email string
    public String generateToken(String email) {
        return Jwts.builder()
                .subject(email)
                .issuedAt(new Date(System.currentTimeMillis()))
                .expiration(new Date(System.currentTimeMillis() + 1000 * 60 * 60 * 10)) // 10 hours
                .signWith(key)
                .compact();
    }

    // Check if the token is valid by verifying if username matches and token is not expired
    public boolean isTokenValid(String token, UserDetails userDetails) {
        final String username = extractUsername(token);
        return (username.equals(userDetails.getUsername())) && !isTokenExpired(token);
    }

    // Helper method to check if the token has expired
    private boolean isTokenExpired(String token) {
        Date expirationDate = extractExpiration(token);
        return expirationDate.before(new Date());
    }

    // Helper method to extract the expiration date from the token
    private Date extractExpiration(String token) {
        return extractClaim(token, Claims::getExpiration);
    }

    // Parse the token and extract all claims (the payload) contained within it
    private Claims extractAllClaims(String token) {
        return Jwts.parser()
                .verifyWith(key) // Verify the signature using our secret key
                .build()
                .parseSignedClaims(token) // Parse the signed claims (payload)
                .getPayload();
    }
}
