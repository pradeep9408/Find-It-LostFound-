package com.project.lostfound.security;

import com.project.lostfound.entity.User;
import com.project.lostfound.enums.Role;
import com.project.lostfound.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.oauth2.client.oidc.userinfo.OidcUserRequest;
import org.springframework.security.oauth2.client.oidc.userinfo.OidcUserService;
import org.springframework.security.oauth2.core.OAuth2AuthenticationException;
import org.springframework.security.oauth2.core.oidc.user.OidcUser;
import org.springframework.stereotype.Service;

import java.util.Arrays;
import java.util.List;
import java.util.Optional;

/**
 * Google issues OIDC tokens, so we extend OidcUserService.
 * After the ID token is validated we find-or-create a local User,
 * automatically granting ADMIN to any email listed in app.admin-emails.
 */
@Service
@RequiredArgsConstructor
public class CustomOAuth2UserService extends OidcUserService {

    private final UserRepository userRepository;

    /**
     * Comma-separated list of emails that should always be ADMIN.
     * Configured in application.properties as: app.admin-emails=a@x.com,b@y.com
     */
    @Value("${app.admin-emails:}")
    private String adminEmailsRaw;

    @Override
    public OidcUser loadUser(OidcUserRequest userRequest) throws OAuth2AuthenticationException {
        // Validate the ID token and fetch user-info from Google
        OidcUser oidcUser = super.loadUser(userRequest);

        String googleId  = oidcUser.getSubject();
        String email     = oidcUser.getEmail();
        String firstName = oidcUser.getGivenName();
        String lastName  = oidcUser.getFamilyName();

        if (email == null || googleId == null) {
            throw new OAuth2AuthenticationException(
                    "Google account must expose email and sub claims");
        }

        // Determine the correct role for this email
        Role assignedRole = resolveRole(email);

        Optional<User> byGoogleId = userRepository.findByGoogleId(googleId);
        Optional<User> byEmail    = userRepository.findByEmail(email);

        User user;

        if (byGoogleId.isPresent()) {
            // Existing Google user — update role in case it changed in config
            user = byGoogleId.get();
            if (user.getRole() != assignedRole) {
                user.setRole(assignedRole);
                userRepository.save(user);
            }
        } else if (byEmail.isPresent()) {
            // Locally registered user with same email — link Google account and sync role
            user = byEmail.get();
            user.setGoogleId(googleId);
            user.setProvider("google");
            if (user.getRole() != assignedRole) {
                user.setRole(assignedRole);
            }
            userRepository.save(user);
        } else {
            // Brand-new user — create with no local password
            user = User.builder()
                    .firstName(firstName != null ? firstName : "")
                    .lastName(lastName  != null ? lastName  : "")
                    .email(email)
                    .password(null)
                    .provider("google")
                    .googleId(googleId)
                    .role(assignedRole)
                    .isActive(true)
                    .build();
            userRepository.save(user);
        }

        return new OAuth2UserPrincipal(
                user,
                oidcUser.getAttributes(),
                oidcUser.getIdToken(),
                oidcUser.getUserInfo()
        );
    }

    /**
     * Returns ADMIN if the email is in the admin-emails list, USER otherwise.
     */
    private Role resolveRole(String email) {
        if (adminEmailsRaw == null || adminEmailsRaw.isBlank()) {
            return Role.USER;
        }
        List<String> adminEmails = Arrays.stream(adminEmailsRaw.split(","))
                .map(String::trim)
                .toList();
        return adminEmails.contains(email) ? Role.ADMIN : Role.USER;
    }
}
