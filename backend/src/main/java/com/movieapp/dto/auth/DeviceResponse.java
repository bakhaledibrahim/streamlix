package com.movieapp.dto.auth;

import com.movieapp.entity.ClientDevice;

import java.time.LocalDateTime;

public class DeviceResponse {

    private Long id;
    private String deviceName;
    private String deviceType;
    private String os;
    private String browser;
    private String ipAddress;
    private String screenResolution;
    private boolean trusted;
    private LocalDateTime lastActive;
    private LocalDateTime createdAt;

    public static DeviceResponse fromEntity(ClientDevice device) {
        DeviceResponse dto = new DeviceResponse();
        dto.id = device.getId();
        dto.deviceName = device.getDeviceName();
        dto.deviceType = device.getDeviceType();
        dto.os = device.getOs();
        dto.browser = device.getBrowser();
        dto.ipAddress = device.getIpAddress();
        dto.screenResolution = device.getScreenResolution();
        dto.trusted = device.isTrusted();
        dto.lastActive = device.getLastActive();
        dto.createdAt = device.getCreatedAt();
        return dto;
    }

    public Long getId() { return id; }
    public String getDeviceName() { return deviceName; }
    public String getDeviceType() { return deviceType; }
    public String getOs() { return os; }
    public String getBrowser() { return browser; }
    public String getIpAddress() { return ipAddress; }
    public String getScreenResolution() { return screenResolution; }
    public boolean isTrusted() { return trusted; }
    public LocalDateTime getLastActive() { return lastActive; }
    public LocalDateTime getCreatedAt() { return createdAt; }
}
