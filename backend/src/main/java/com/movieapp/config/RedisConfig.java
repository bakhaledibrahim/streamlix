package com.movieapp.config;

import org.springframework.boot.autoconfigure.data.redis.RedisProperties;
import org.springframework.cache.CacheManager;
import org.springframework.cache.annotation.EnableCaching;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.data.redis.cache.RedisCacheConfiguration;
import org.springframework.data.redis.cache.RedisCacheManager;
import org.springframework.data.redis.connection.RedisConnectionFactory;
import org.springframework.data.redis.connection.RedisStandaloneConfiguration;
import org.springframework.data.redis.connection.jedis.JedisConnectionFactory;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.data.redis.serializer.GenericJackson2JsonRedisSerializer;
import org.springframework.data.redis.serializer.RedisSerializationContext;
import org.springframework.data.redis.serializer.StringRedisSerializer;

import java.time.Duration;
import java.util.HashMap;
import java.util.Map;

@Configuration
@EnableCaching
public class RedisConfig {

    private final RedisProperties redisProperties;

    public RedisConfig(RedisProperties redisProperties) {
        this.redisProperties = redisProperties;
    }

    @Bean
    public JedisConnectionFactory redisConnectionFactory() {
        RedisStandaloneConfiguration config = new RedisStandaloneConfiguration();
        config.setHostName(redisProperties.getHost());
        config.setPort(redisProperties.getPort());
        if (redisProperties.getPassword() != null && !redisProperties.getPassword().isEmpty()) {
            config.setPassword(redisProperties.getPassword());
        }
        JedisConnectionFactory factory = new JedisConnectionFactory(config);
        factory.setTimeout(2000);
        return factory;
    }

    @Bean
    public RedisTemplate<String, Object> redisTemplate() {
        RedisTemplate<String, Object> template = new RedisTemplate<>();
        template.setConnectionFactory(redisConnectionFactory());
        template.setKeySerializer(new StringRedisSerializer());
        template.setValueSerializer(new GenericJackson2JsonRedisSerializer());
        template.setHashKeySerializer(new StringRedisSerializer());
        template.setHashValueSerializer(new GenericJackson2JsonRedisSerializer());
        template.afterPropertiesSet();
        return template;
    }

    @Bean
    public CacheManager cacheManager(RedisConnectionFactory connectionFactory) {
        RedisCacheConfiguration defaultConfig = RedisCacheConfiguration.defaultCacheConfig()
                .entryTtl(Duration.ofMinutes(30))
                .serializeKeysWith(
                        RedisSerializationContext.SerializationPair.fromSerializer(
                                new StringRedisSerializer()))
                .serializeValuesWith(
                        RedisSerializationContext.SerializationPair.fromSerializer(
                                new GenericJackson2JsonRedisSerializer()))
                .disableCachingNullValues();

        Map<String, RedisCacheConfiguration> cacheConfigurations = new HashMap<>();

        cacheConfigurations.put("trending", defaultConfig.entryTtl(Duration.ofMinutes(5)));
        cacheConfigurations.put("popular", defaultConfig.entryTtl(Duration.ofMinutes(5)));
        cacheConfigurations.put("topRated", defaultConfig.entryTtl(Duration.ofMinutes(5)));
        cacheConfigurations.put("upcoming", defaultConfig.entryTtl(Duration.ofMinutes(10)));
        cacheConfigurations.put("nowPlaying", defaultConfig.entryTtl(Duration.ofMinutes(10)));

        cacheConfigurations.put("movieDetails", defaultConfig.entryTtl(Duration.ofHours(1)));
        cacheConfigurations.put("tvDetails", defaultConfig.entryTtl(Duration.ofHours(1)));
        cacheConfigurations.put("personDetails", defaultConfig.entryTtl(Duration.ofHours(1)));

        cacheConfigurations.put("genres", defaultConfig.entryTtl(Duration.ofHours(24)));
        cacheConfigurations.put("providers", defaultConfig.entryTtl(Duration.ofHours(24)));

        cacheConfigurations.put("searchResults", defaultConfig.entryTtl(Duration.ofMinutes(10)));
        cacheConfigurations.put("discoverResults", defaultConfig.entryTtl(Duration.ofMinutes(10)));

        cacheConfigurations.put("homeScreen", defaultConfig.entryTtl(Duration.ofMinutes(5)));

        return RedisCacheManager.builder(connectionFactory)
                .cacheDefaults(defaultConfig)
                .withInitialCacheConfigurations(cacheConfigurations)
                .build();
    }
}