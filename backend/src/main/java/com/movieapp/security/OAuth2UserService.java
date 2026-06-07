package com.movieapp.security;

import com.movieapp.entity.Role;
import com.movieapp.entity.User;
import com.movieapp.repository.RoleRepository;
import com.movieapp.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.oauth2.client.userinfo.DefaultOAuth2UserService;
import org.springframework.security.oauth2.client.userinfo.OAuth2UserRequest;
import org.springframework.security.oauth2.core.OAuth2AuthenticationException;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.stereotype.Service;

import java.util.Collections;
import java.util.HashSet;
import java.util.Map;
import java.util.UUID;

@Service
public class OAuth2UserService extends DefaultOAuth2UserService {

    private static final Logger log = LoggerFactory.getLogger(OAuth2UserService.class);

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;

    public OAuth2UserService(UserRepository userRepository, RoleRepository roleRepository) {
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
    }

    @Override
    public OAuth2User loadUser(OAuth2UserRequest userRequest) throws OAuth2AuthenticationException {
        OAuth2User oAuth2User = super.loadUser(userRequest);
        String registrationId = userRequest.getClientRegistration().getRegistrationId();
        Map<String, Object> attributes = oAuth2User.getAttributes();

        String email = extractEmail(registrationId, attributes);
        String name = extractName(registrationId, attributes);
        String avatar = extractAvatar(registrationId, attributes);

        User user = userRepository.findByEmail(email).orElseGet(() -> {
            User newUser = new User();
            newUser.setUsername(name + "_" + UUID.randomUUID().toString().substring(0, 6));
            newUser.setEmail(email);
            newUser.setPassword(UUID.randomUUID().toString());
            newUser.setAvatar(avatar);
            newUser.setEmailVerified(true);
            newUser.setTheme("dark");
            newUser.setLanguage("en");
            Role userRole = roleRepository.findByName(Role.RoleType.ROLE_USER)
                    .orElseThrow(() -> new RuntimeException("Default role not found"));
            newUser.setRoles(new HashSet<>(Collections.singletonList(userRole)));
            User saved = userRepository.save(newUser);
            log.info("New OAuth2 user created: {} via {}", email, registrationId);
            return saved;
        });

        log.info("OAuth2 login: {} via {}", email, registrationId);
        return UserPrincipal.create(user, attributes);
    }

    private String extractEmail(String registrationId, Map<String, Object> attrs) {
        if ("google".equals(registrationId)) return (String) attrs.get("email");
        if ("github".equals(registrationId)) return attrs.get("login") + "@github.oauth";
        if ("facebook".equals(registrationId)) return (String) attrs.get("email");
        return (String) attrs.get("email");
    }

    private String extractName(String registrationId, Map<String, Object> attrs) {
        if ("google".equals(registrationId)) return (String) attrs.get("name");
        if ("github".equals(registrationId)) return (String) attrs.get("login");
        if ("facebook".equals(registrationId)) return (String) attrs.get("name");
        return (String) attrs.get("name");
    }

    @SuppressWarnings("unchecked")
    private String extractAvatar(String registrationId, Map<String, Object> attrs) {
        if ("google".equals(registrationId)) return (String) attrs.get("picture");
        if ("github".equals(registrationId)) return (String) attrs.get("avatar_url");
        if ("facebook".equals(registrationId)) {
            Map<String, Object> picture = (Map<String, Object>) attrs.get("picture");
            if (picture != null) {
                Map<String, Object> data = (Map<String, Object>) picture.get("data");
                if (data != null) return (String) data.get("url");
            }
        }
        return null;
    }
}