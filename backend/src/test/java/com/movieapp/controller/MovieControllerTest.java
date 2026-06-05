package com.movieapp.controller;

import com.movieapp.tmdb.service.TmdbService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.test.context.junit.jupiter.SpringExtension;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@ExtendWith(SpringExtension.class)
@WebMvcTest(MovieController.class)
class MovieControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private TmdbService tmdbService;

    @Test
    void shouldGetPopularMovies() throws Exception {
        mockMvc.perform(get("/movies/popular"))
                .andExpect(status().isOk());
    }

    @Test
    void shouldGetMovieDetails() throws Exception {
        mockMvc.perform(get("/movies/550"))
                .andExpect(status().isOk());
    }

    @Test
    void shouldGetTrendingMovies() throws Exception {
        mockMvc.perform(get("/movies/trending/day"))
                .andExpect(status().isOk());
        mockMvc.perform(get("/movies/trending/week"))
                .andExpect(status().isOk());
    }
}