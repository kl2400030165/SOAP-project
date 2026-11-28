package com.resolvenow.complaintservice.client;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;

import java.util.HashMap;
import java.util.Map;

@Component
public class NotificationServiceClient {

    private static final Logger log = LoggerFactory.getLogger(NotificationServiceClient.class);

    private final RestTemplate restTemplate;

    @Value("${services.notification-service-url}")
    private String notificationServiceUrl;

    public NotificationServiceClient(RestTemplate restTemplate) {
        this.restTemplate = restTemplate;
    }

    public void sendNotification(Long userId, String title, String message, String type, Long referenceId) {
        try {
            Map<String, Object> request = new HashMap<>();
            request.put("userId", userId);
            request.put("title", title);
            request.put("message", message);
            request.put("type", type);
            request.put("relatedEntityId", referenceId);
            request.put("relatedEntityType", "COMPLAINT");
            request.put("referenceId", referenceId);
            request.put("referenceType", "COMPLAINT");
            restTemplate.postForObject(notificationServiceUrl + "/api/notifications", request, Object.class);
            log.info("Notification sent to user {} for complaint {}", userId, referenceId);
        } catch (Exception e) {
            log.error("Failed to send notification: {}", e.getMessage());
        }
    }
}
