package com.movieapp.tmdb.mapper;

import com.movieapp.tmdb.dto.*;
import org.springframework.stereotype.Component;

import java.util.*;
import java.util.stream.Collectors;

@Component
public class TmdbMapper {

    public Map<String, Object> mapMovieResponse(TmdbMovieResponse movie) {
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("id", movie.getId());
        result.put("title", movie.getTitle());
        result.put("originalTitle", movie.getOriginalTitle());
        result.put("overview", movie.getOverview());
        result.put("posterPath", movie.getPosterPath());
        result.put("backdropPath", movie.getBackdropPath());
        result.put("releaseDate", movie.getReleaseDate());
        result.put("voteAverage", movie.getVoteAverage());
        result.put("voteCount", movie.getVoteCount());
        result.put("popularity", movie.getPopularity());
        result.put("status", movie.getStatus());
        result.put("tagline", movie.getTagline());
        result.put("originalLanguage", movie.getOriginalLanguage());
        result.put("runtime", movie.getRuntime());
        result.put("budget", movie.getBudget());
        result.put("revenue", movie.getRevenue());
        result.put("homepage", movie.getHomepage());
        result.put("imdbId", movie.getImdbId());
        result.put("adult", movie.getAdult());

        if (movie.getGenres() != null) {
            result.put("genres", movie.getGenres().stream()
                    .map(g -> {
                        Map<String, Object> genreMap = new LinkedHashMap<>();
                        genreMap.put("id", g.getId());
                        genreMap.put("name", g.getName());
                        return genreMap;
                    }).collect(Collectors.toList()));
        }

        if (movie.getProductionCompanies() != null) {
            result.put("productionCompanies", movie.getProductionCompanies().stream()
                    .map(c -> {
                        Map<String, Object> companyMap = new LinkedHashMap<>();
                        companyMap.put("id", c.getId());
                        companyMap.put("name", c.getName());
                        companyMap.put("logoPath", c.getLogoPath());
                        companyMap.put("originCountry", c.getOriginCountry());
                        return companyMap;
                    }).collect(Collectors.toList()));
        }

        if (movie.getProductionCountries() != null) {
            result.put("productionCountries", movie.getProductionCountries().stream()
                    .map(c -> {
                        Map<String, Object> countryMap = new LinkedHashMap<>();
                        countryMap.put("iso31661", c.getIso3166_1());
                        countryMap.put("name", c.getName());
                        return countryMap;
                    }).collect(Collectors.toList()));
        }

        if (movie.getSpokenLanguages() != null) {
            result.put("spokenLanguages", movie.getSpokenLanguages().stream()
                    .map(l -> {
                        Map<String, Object> langMap = new LinkedHashMap<>();
                        langMap.put("iso6391", l.getIso639_1());
                        langMap.put("name", l.getName());
                        langMap.put("englishName", l.getEnglishName());
                        return langMap;
                    }).collect(Collectors.toList()));
        }

        return result;
    }

    public Map<String, Object> mapTvResponse(TmdbTvResponse tv) {
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("id", tv.getId());
        result.put("name", tv.getName());
        result.put("originalName", tv.getOriginalName());
        result.put("overview", tv.getOverview());
        result.put("posterPath", tv.getPosterPath());
        result.put("backdropPath", tv.getBackdropPath());
        result.put("firstAirDate", tv.getFirstAirDate());
        result.put("lastAirDate", tv.getLastAirDate());
        result.put("voteAverage", tv.getVoteAverage());
        result.put("voteCount", tv.getVoteCount());
        result.put("popularity", tv.getPopularity());
        result.put("status", tv.getStatus());
        result.put("type", tv.getType());
        result.put("tagline", tv.getTagline());
        result.put("originalLanguage", tv.getOriginalLanguage());
        result.put("numberOfSeasons", tv.getNumberOfSeasons());
        result.put("numberOfEpisodes", tv.getNumberOfEpisodes());
        result.put("episodeRunTime", tv.getEpisodeRunTime());
        result.put("inProduction", tv.getInProduction());
        result.put("originCountry", tv.getOriginCountry());

        if (tv.getGenres() != null) {
            result.put("genres", tv.getGenres().stream()
                    .map(g -> {
                        Map<String, Object> genreMap = new LinkedHashMap<>();
                        genreMap.put("id", g.getId());
                        genreMap.put("name", g.getName());
                        return genreMap;
                    }).collect(Collectors.toList()));
        }

        if (tv.getNetworks() != null) {
            result.put("networks", tv.getNetworks().stream()
                    .map(n -> {
                        Map<String, Object> networkMap = new LinkedHashMap<>();
                        networkMap.put("id", n.getId());
                        networkMap.put("name", n.getName());
                        networkMap.put("logoPath", n.getLogoPath());
                        networkMap.put("originCountry", n.getOriginCountry());
                        return networkMap;
                    }).collect(Collectors.toList()));
        }

        if (tv.getSeasons() != null) {
            result.put("seasons", tv.getSeasons().stream()
                    .map(s -> {
                        Map<String, Object> seasonMap = new LinkedHashMap<>();
                        seasonMap.put("id", s.getId());
                        seasonMap.put("name", s.getName());
                        seasonMap.put("overview", s.getOverview());
                        seasonMap.put("airDate", s.getAirDate());
                        seasonMap.put("episodeCount", s.getEpisodeCount());
                        seasonMap.put("posterPath", s.getPosterPath());
                        seasonMap.put("seasonNumber", s.getSeasonNumber());
                        seasonMap.put("voteAverage", s.getVoteAverage());
                        return seasonMap;
                    }).collect(Collectors.toList()));
        }

        if (tv.getCreatedBy() != null) {
            result.put("createdBy", tv.getCreatedBy().stream()
                    .map(c -> {
                        Map<String, Object> creatorMap = new LinkedHashMap<>();
                        creatorMap.put("id", c.getId());
                        creatorMap.put("name", c.getName());
                        creatorMap.put("profilePath", c.getProfilePath());
                        return creatorMap;
                    }).collect(Collectors.toList()));
        }

        return result;
    }

    public Map<String, Object> mapPaginatedResponse(TmdbPaginatedResponse response) {
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("page", response.getPage());
        result.put("totalPages", response.getTotalPages());
        result.put("totalResults", response.getTotalResults());

        if (response.getResults() != null) {
            result.put("results", response.getResults().stream()
                    .map(this::mapMovieListItem)
                    .collect(Collectors.toList()));
        }

        return result;
    }

    public Map<String, Object> mapMovieListItem(TmdbMovieResponse movie) {
        Map<String, Object> item = new LinkedHashMap<>();
        item.put("id", movie.getId());
        item.put("title", movie.getTitle());
        item.put("name", movie.getName());
        item.put("overview", movie.getOverview());
        String poster = movie.getPosterPath() != null ? movie.getPosterPath() : movie.getProfilePath();
        item.put("posterPath", poster);
        item.put("backdropPath", movie.getBackdropPath());
        item.put("releaseDate", movie.getReleaseDate());
        item.put("firstAirDate", movie.getFirstAirDate());
        item.put("voteAverage", movie.getVoteAverage());
        item.put("voteCount", movie.getVoteCount());
        item.put("popularity", movie.getPopularity());
        item.put("genreIds", movie.getGenreIds());
        item.put("originalLanguage", movie.getOriginalLanguage());
        item.put("adult", movie.getAdult());
        item.put("mediaType", movie.getMediaType());
        return item;
    }

    public Map<String, Object> mapTvListItem(TmdbTvResponse tv) {
        Map<String, Object> item = new LinkedHashMap<>();
        item.put("id", tv.getId());
        item.put("name", tv.getName());
        item.put("overview", tv.getOverview());
        item.put("posterPath", tv.getPosterPath());
        item.put("backdropPath", tv.getBackdropPath());
        item.put("firstAirDate", tv.getFirstAirDate());
        item.put("voteAverage", tv.getVoteAverage());
        item.put("voteCount", tv.getVoteCount());
        item.put("popularity", tv.getPopularity());
        item.put("genreIds", tv.getGenreIds());
        item.put("originalLanguage", tv.getOriginalLanguage());
        item.put("originCountry", tv.getOriginCountry());
        item.put("mediaType", tv.getMediaType());
        return item;
    }

    public List<Map<String, Object>> mapVideoList(TmdbVideoResponse videoResponse) {
        if (videoResponse == null || videoResponse.getResults() == null) return Collections.emptyList();
        return videoResponse.getResults().stream().map(v -> {
            Map<String, Object> item = new LinkedHashMap<>();
            item.put("id", v.getId());
            item.put("key", v.getKey());
            item.put("name", v.getName());
            item.put("site", v.getSite());
            item.put("type", v.getType());
            item.put("official", v.getOfficial());
            item.put("publishedAt", v.getPublishedAt());
            return item;
        }).collect(Collectors.toList());
    }

    public Map<String, Object> mapImages(TmdbImageResponse imageResponse) {
        Map<String, Object> result = new LinkedHashMap<>();
        if (imageResponse == null) return result;

        if (imageResponse.getBackdrops() != null) {
            result.put("backdrops", imageResponse.getBackdrops().stream()
                    .map(this::mapImage).collect(Collectors.toList()));
        }
        if (imageResponse.getPosters() != null) {
            result.put("posters", imageResponse.getPosters().stream()
                    .map(this::mapImage).collect(Collectors.toList()));
        }
        if (imageResponse.getLogos() != null) {
            result.put("logos", imageResponse.getLogos().stream()
                    .map(this::mapImage).collect(Collectors.toList()));
        }
        return result;
    }

    private Map<String, Object> mapImage(TmdbImageResponse.TmdbImage image) {
        Map<String, Object> item = new LinkedHashMap<>();
        item.put("aspectRatio", image.getAspectRatio());
        item.put("height", image.getHeight());
        item.put("width", image.getWidth());
        item.put("filePath", image.getFilePath());
        item.put("voteAverage", image.getVoteAverage());
        item.put("voteCount", image.getVoteCount());
        item.put("language", image.getIso639_1());
        return item;
    }

    public Map<String, Object> mapCredits(TmdbCreditResponse credits) {
        Map<String, Object> result = new LinkedHashMap<>();
        if (credits == null) return result;

        if (credits.getCast() != null) {
            result.put("cast", credits.getCast().stream()
                    .map(c -> {
                        Map<String, Object> item = new LinkedHashMap<>();
                        item.put("id", c.getId());
                        item.put("name", c.getName());
                        item.put("character", c.getCharacter());
                        item.put("profilePath", c.getProfilePath());
                        item.put("order", c.getOrder());
                        item.put("knownForDepartment", c.getKnownForDepartment());
                        item.put("popularity", c.getPopularity());
                        return item;
                    }).collect(Collectors.toList()));
        }

        if (credits.getCrew() != null) {
            Map<String, List<Map<String, Object>>> crewByDepartment = new LinkedHashMap<>();
            credits.getCrew().forEach(c -> {
                Map<String, Object> item = new LinkedHashMap<>();
                item.put("id", c.getId());
                item.put("name", c.getName());
                item.put("job", c.getJob());
                item.put("department", c.getDepartment());
                item.put("profilePath", c.getProfilePath());
                item.put("popularity", c.getPopularity());

                crewByDepartment.computeIfAbsent(
                    c.getDepartment() != null ? c.getDepartment() : "Other",
                    k -> new ArrayList<>()).add(item);
            });
            result.put("crew", crewByDepartment);
        }

        return result;
    }

    public Map<String, Object> mapPersonListResponse(TmdbPersonListResponse response) {
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("page", response.getPage());
        result.put("totalPages", response.getTotalPages());
        result.put("totalResults", response.getTotalResults());

        if (response.getResults() != null) {
            result.put("results", response.getResults().stream().map(p -> {
                Map<String, Object> item = new LinkedHashMap<>();
                item.put("id", p.getId());
                item.put("name", p.getName());
                item.put("profilePath", p.getProfilePath());
                item.put("adult", p.getAdult());
                item.put("popularity", p.getPopularity());
                item.put("knownForDepartment", p.getKnownForDepartment());
                return item;
            }).collect(Collectors.toList()));
        }

        return result;
    }

    public Map<String, Object> mapPersonCreditsResponse(TmdbPersonCreditsResponse credits) {
        return mapPersonCreditsResponse(credits, "movie");
    }

    public Map<String, Object> mapPersonCreditsResponse(TmdbPersonCreditsResponse credits, String defaultMediaType) {
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("id", credits.getId());

        final String mediaType = defaultMediaType;

        if (credits.getCast() != null) {
            result.put("cast", credits.getCast().stream().map(c -> {
                Map<String, Object> item = new LinkedHashMap<>();
                item.put("id", c.getId());
                item.put("title", c.getTitle());
                item.put("name", c.getName());
                item.put("character", c.getCharacter());
                item.put("posterPath", c.getPosterPath());
                item.put("backdropPath", c.getBackdropPath());
                item.put("releaseDate", c.getReleaseDate());
                item.put("firstAirDate", c.getFirstAirDate());
                item.put("voteAverage", c.getVoteAverage());
                item.put("voteCount", c.getVoteCount());
                item.put("popularity", c.getPopularity());
                item.put("genreIds", c.getGenreIds());
                item.put("overview", c.getOverview());
                item.put("mediaType", c.getMediaType() != null ? c.getMediaType() : mediaType);
                return item;
            }).collect(Collectors.toList()));
        }

        if (credits.getCrew() != null) {
            result.put("crew", credits.getCrew().stream().map(c -> {
                Map<String, Object> item = new LinkedHashMap<>();
                item.put("id", c.getId());
                item.put("title", c.getTitle());
                item.put("name", c.getName());
                item.put("job", c.getJob());
                item.put("department", c.getDepartment());
                item.put("posterPath", c.getPosterPath());
                item.put("backdropPath", c.getBackdropPath());
                item.put("releaseDate", c.getReleaseDate());
                item.put("firstAirDate", c.getFirstAirDate());
                item.put("voteAverage", c.getVoteAverage());
                item.put("voteCount", c.getVoteCount());
                item.put("popularity", c.getPopularity());
                item.put("genreIds", c.getGenreIds());
                item.put("overview", c.getOverview());
                item.put("mediaType", c.getMediaType() != null ? c.getMediaType() : mediaType);
                return item;
            }).collect(Collectors.toList()));
        }

        return result;
    }

    public Map<String, Object> mapPersonResponse(TmdbPersonResponse person) {
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("id", person.getId());
        result.put("name", person.getName());
        result.put("knownForDepartment", person.getKnownForDepartment());
        result.put("biography", person.getBiography());
        result.put("birthday", person.getBirthday());
        result.put("deathday", person.getDeathday());
        result.put("placeOfBirth", person.getPlaceOfBirth());
        result.put("popularity", person.getPopularity());
        result.put("profilePath", person.getProfilePath());
        result.put("adult", person.getAdult());
        result.put("alsoKnownAs", person.getAlsoKnownAs());
        result.put("imdbId", person.getImdbId());
        result.put("homepage", person.getHomepage());
        return result;
    }
}