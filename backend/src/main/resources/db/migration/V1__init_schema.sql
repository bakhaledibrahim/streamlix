CREATE TABLE roles (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(20) NOT NULL UNIQUE
);

CREATE TABLE users (
    id BIGSERIAL PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    avatar VARCHAR(500),
    country VARCHAR(100),
    language VARCHAR(10),
    theme VARCHAR(20),
    email_verified BOOLEAN NOT NULL DEFAULT FALSE,
    verification_token VARCHAR(255),
    reset_token VARCHAR(255),
    reset_token_expiry TIMESTAMP,
    refresh_token VARCHAR(500),
    remember_me_token VARCHAR(500),
    failed_attempts INT DEFAULT 0,
    locked_until TIMESTAMP,
    last_login TIMESTAMP,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE user_roles (
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    role_id BIGINT NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
    PRIMARY KEY (user_id, role_id)
);

CREATE TABLE favorites (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    media_type VARCHAR(10) NOT NULL,
    media_id BIGINT NOT NULL,
    media_title VARCHAR(500),
    media_poster VARCHAR(500),
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    UNIQUE (user_id, media_type, media_id)
);

CREATE TABLE watchlist (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    media_type VARCHAR(10) NOT NULL,
    media_id BIGINT NOT NULL,
    media_title VARCHAR(500),
    media_poster VARCHAR(500),
    added_at TIMESTAMP NOT NULL DEFAULT NOW(),
    UNIQUE (user_id, media_type, media_id)
);

CREATE TABLE viewing_history (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    media_type VARCHAR(10) NOT NULL,
    media_id BIGINT NOT NULL,
    media_title VARCHAR(500),
    media_poster VARCHAR(500),
    season_number INT,
    episode_number INT,
    progress_seconds BIGINT,
    duration_seconds BIGINT,
    completed BOOLEAN NOT NULL DEFAULT FALSE,
    watched_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE ratings (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    media_type VARCHAR(10) NOT NULL,
    media_id BIGINT NOT NULL,
    rating INT NOT NULL CHECK (rating >= 1 AND rating <= 10),
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
    UNIQUE (user_id, media_type, media_id)
);

CREATE TABLE reviews (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    media_type VARCHAR(10) NOT NULL,
    media_id BIGINT NOT NULL,
    content TEXT NOT NULL,
    rating INT NOT NULL CHECK (rating >= 1 AND rating <= 10),
    is_approved BOOLEAN DEFAULT FALSE,
    is_flagged BOOLEAN DEFAULT FALSE,
    moderation_reason VARCHAR(500),
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_favorites_user ON favorites(user_id);
CREATE INDEX idx_favorites_media ON favorites(media_type, media_id);
CREATE INDEX idx_watchlist_user ON watchlist(user_id);
CREATE INDEX idx_watchlist_media ON watchlist(media_type, media_id);
CREATE INDEX idx_history_user ON viewing_history(user_id);
CREATE INDEX idx_history_media ON viewing_history(media_type, media_id);
CREATE INDEX idx_history_watched ON viewing_history(watched_at DESC);
CREATE INDEX idx_ratings_user ON ratings(user_id);
CREATE INDEX idx_ratings_media ON ratings(media_type, media_id);
CREATE INDEX idx_reviews_user ON reviews(user_id);
CREATE INDEX idx_reviews_media ON reviews(media_type, media_id);
CREATE INDEX idx_reviews_approved ON reviews(is_approved);
CREATE INDEX idx_reviews_flagged ON reviews(is_flagged);
CREATE INDEX idx_user_email ON users(email);
CREATE INDEX idx_user_username ON users(username);

INSERT INTO roles (name) VALUES ('ROLE_USER'), ('ROLE_ADMIN'), ('ROLE_MODERATOR');
