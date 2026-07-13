package com.project.lostfound.security;

import com.project.lostfound.entity.User;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.oauth2.core.oidc.OidcIdToken;
import org.springframework.security.oauth2.core.oidc.OidcUserInfo;
import org.springframework.security.oauth2.core.oidc.user.OidcUser;

import java.util.Collection;
import java.util.Map;

/**
 * Wraps our local User entity together with the OIDC data from Google.
 * Implements OidcUser (which extends OAuth2User) so that Spring Security
 * is satisfied regardless of which interface it tries to cast to.
 */
public class OAuth2UserPrincipal implements OidcUser {

    private final User         user;
    private final Map<String, Object> attributes;
    private final OidcIdToken  idToken;
    private final OidcUserInfo userInfo;

    public OAuth2UserPrincipal(
            User user,
            Map<String, Object> attributes,
            OidcIdToken idToken,
            OidcUserInfo userInfo
    ) {
        this.user       = user;
        this.attributes = attributes;
        this.idToken    = idToken;
        this.userInfo   = userInfo;
    }

    public User getUser() {
        return user;
    }

    // ── OidcUser ──────────────────────────────────────────────────────────────

    @Override
    public OidcIdToken getIdToken() {
        return idToken;
    }

    @Override
    public OidcUserInfo getUserInfo() {
        return userInfo;
    }

    @Override
    public Map<String, Object> getClaims() {
        return idToken != null ? idToken.getClaims() : attributes;
    }

    // ── OAuth2User ────────────────────────────────────────────────────────────

    @Override
    public Map<String, Object> getAttributes() {
        return attributes;
    }

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        return user.getAuthorities();
    }

    /** Spring's getName() — we use email as the unique identifier. */
    @Override
    public String getName() {
        return user.getEmail();
    }
}
