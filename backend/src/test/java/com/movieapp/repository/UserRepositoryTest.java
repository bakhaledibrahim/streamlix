package com.movieapp.repository;

import com.movieapp.entity.User;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.boot.test.autoconfigure.orm.jpa.TestEntityManager;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;

@DataJpaTest
class UserRepositoryTest {

    @Autowired
    private TestEntityManager entityManager;

    @Autowired
    private UserRepository userRepository;

    @Test
    void shouldFindUserByUsername() {
        User user = new User();
        user.setUsername("testuser");
        user.setEmail("test@example.com");
        user.setPassword("password");
        entityManager.persist(user);
        entityManager.flush();

        Optional<User> found = userRepository.findByUsername("testuser");
        assertTrue(found.isPresent());
        assertEquals("testuser", found.get().getUsername());
    }

    @Test
    void shouldFindUserByEmail() {
        User user = new User();
        user.setUsername("testuser2");
        user.setEmail("test2@example.com");
        user.setPassword("password");
        entityManager.persist(user);
        entityManager.flush();

        Optional<User> found = userRepository.findByEmail("test2@example.com");
        assertTrue(found.isPresent());
        assertEquals("test2@example.com", found.get().getEmail());
    }

    @Test
    void shouldCheckUsernameExists() {
        User user = new User();
        user.setUsername("uniqueuser");
        user.setEmail("unique@example.com");
        user.setPassword("password");
        entityManager.persist(user);
        entityManager.flush();

        assertTrue(userRepository.existsByUsername("uniqueuser"));
        assertFalse(userRepository.existsByUsername("nonexistent"));
    }
}