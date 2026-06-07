package com.movieapp.config;

import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.oauth2.client.registration.ClientRegistration;
import org.springframework.security.oauth2.client.registration.InMemoryClientRegistrationRepository;
import org.springframework.security.oauth2.client.registration.ClientRegistrationRepository;
import org.springframework.security.oauth2.core.AuthorizationGrantType;

import java.util.ArrayList;
import java.util.List;

@Configuration
@ConditionalOnProperty(name = "app.oauth2.enabled", havingValue = "true")
public class OAuth2ClientConfig {

    @Bean
    public ClientRegistrationRepository clientRegistrationRepository(
            @org.springframework.beans.factory.annotation.Value("${GOOGLE_CLIENT_ID:}") String googleClientId,
            @org.springframework.beans.factory.annotation.Value("${GOOGLE_CLIENT_SECRET:}") String googleClientSecret,
            @org.springframework.beans.factory.annotation.Value("${GITHUB_CLIENT_ID:}") String githubClientId,
            @org.springframework.beans.factory.annotation.Value("${GITHUB_CLIENT_SECRET:}") String githubClientSecret,
            @org.springframework.beans.factory.annotation.Value("${FACEBOOK_CLIENT_ID:}") String facebookClientId,
            @org.springframework.beans.factory.annotation.Value("${FACEBOOK_CLIENT_SECRET:}") String facebookClientSecret) {

        List<ClientRegistration> registrations = new ArrayList<>();

        if (googleClientId != null && !googleClientId.isEmpty()) {
            registrations.add(ClientRegistration.withRegistrationId("google")
                    .clientId(googleClientId)
                    .clientSecret(googleClientSecret)
                    .authorizationGrantType(AuthorizationGrantType.AUTHORIZATION_CODE)
                    .redirectUri("{baseUrl}/{action}/oauth2/code/{registrationId}")
                    .scope("profile", "email")
                    .authorizationUri("https://accounts.google.com/o/oauth2/v2/auth")
                    .tokenUri("https://www.googleapis.com/oauth2/v4/token")
                    .userInfoUri("https://www.googleapis.com/oauth2/v3/userinfo")
                    .userNameAttributeName("sub")
                    .clientName("Google")
                    .build());
        }

        if (githubClientId != null && !githubClientId.isEmpty()) {
            registrations.add(ClientRegistration.withRegistrationId("github")
                    .clientId(githubClientId)
                    .clientSecret(githubClientSecret)
                    .authorizationGrantType(AuthorizationGrantType.AUTHORIZATION_CODE)
                    .redirectUri("{baseUrl}/{action}/oauth2/code/{registrationId}")
                    .scope("read:user", "user:email")
                    .authorizationUri("https://github.com/login/oauth/authorize")
                    .tokenUri("https://github.com/login/oauth/access_token")
                    .userInfoUri("https://api.github.com/user")
                    .userNameAttributeName("id")
                    .clientName("GitHub")
                    .build());
        }

        if (facebookClientId != null && !facebookClientId.isEmpty()) {
            registrations.add(ClientRegistration.withRegistrationId("facebook")
                    .clientId(facebookClientId)
                    .clientSecret(facebookClientSecret)
                    .authorizationGrantType(AuthorizationGrantType.AUTHORIZATION_CODE)
                    .redirectUri("{baseUrl}/{action}/oauth2/code/{registrationId}")
                    .scope("email", "public_profile")
                    .authorizationUri("https://www.facebook.com/v12.0/dialog/oauth")
                    .tokenUri("https://graph.facebook.com/v12.0/oauth/access_token")
                    .userInfoUri("https://graph.facebook.com/me?fields=id,name,email,picture")
                    .userNameAttributeName("id")
                    .clientName("Facebook")
                    .build());
        }

        return new InMemoryClientRegistrationRepository(registrations);
    }
}
