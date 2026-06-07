CREATE TABLE client_devices (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    device_name VARCHAR(255),
    device_type VARCHAR(50),
    os VARCHAR(100),
    browser VARCHAR(100),
    user_agent TEXT,
    ip_address VARCHAR(45),
    screen_resolution VARCHAR(20),
    is_trusted BOOLEAN NOT NULL DEFAULT FALSE,
    last_active TIMESTAMP NOT NULL DEFAULT NOW(),
    created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_client_devices_user ON client_devices(user_id);
CREATE INDEX idx_client_devices_last_active ON client_devices(last_active DESC);
