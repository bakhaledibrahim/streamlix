package com.movieapp.service;

import com.movieapp.dto.auth.DeviceResponse;
import com.movieapp.entity.ClientDevice;
import com.movieapp.entity.User;
import com.movieapp.exception.ResourceNotFoundException;
import com.movieapp.repository.ClientDeviceRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class ClientDeviceService {

    private static final Logger log = LoggerFactory.getLogger(ClientDeviceService.class);

    private final ClientDeviceRepository clientDeviceRepository;

    public ClientDeviceService(ClientDeviceRepository clientDeviceRepository) {
        this.clientDeviceRepository = clientDeviceRepository;
    }

    @Transactional
    public ClientDevice recordLogin(User user, String deviceName, String deviceType,
                                     String os, String browser, String userAgent,
                                     String ipAddress, String screenResolution) {
        ClientDevice device = new ClientDevice();
        device.setUser(user);
        device.setDeviceName(deviceName);
        device.setDeviceType(deviceType);
        device.setOs(os);
        device.setBrowser(browser);
        device.setUserAgent(userAgent);
        device.setIpAddress(ipAddress);
        device.setScreenResolution(screenResolution);
        device = clientDeviceRepository.save(device);

        log.info("Device recorded: user={}, type={}, os={}, browser={}, ip={}",
                user.getUsername(), deviceType, os, browser, ipAddress);
        return device;
    }

    @Transactional(readOnly = true)
    public List<DeviceResponse> getUserDevices(Long userId) {
        return clientDeviceRepository.findByUserIdOrderByLastActiveDesc(userId)
                .stream()
                .map(DeviceResponse::fromEntity)
                .collect(Collectors.toList());
    }

    @Transactional
    public void removeDevice(Long deviceId, Long userId) {
        ClientDevice device = clientDeviceRepository.findByIdAndUserId(deviceId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Device", "id", String.valueOf(deviceId)));
        clientDeviceRepository.delete(device);
        log.info("Device removed: deviceId={}, userId={}", deviceId, userId);
    }

    @Transactional
    public void trustDevice(Long deviceId, Long userId, boolean trusted) {
        ClientDevice device = clientDeviceRepository.findByIdAndUserId(deviceId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Device", "id", String.valueOf(deviceId)));
        device.setTrusted(trusted);
        clientDeviceRepository.save(device);
        log.info("Device trust updated: deviceId={}, userId={}, trusted={}", deviceId, userId, trusted);
    }

    @Transactional
    public void updateLastActive(Long deviceId) {
        clientDeviceRepository.updateLastActive(deviceId, LocalDateTime.now());
    }
}
