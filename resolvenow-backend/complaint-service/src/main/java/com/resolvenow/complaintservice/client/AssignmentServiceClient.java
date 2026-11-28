package com.resolvenow.complaintservice.client;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;

import java.util.HashMap;
import java.util.Map;

@Component
public class AssignmentServiceClient {

    private static final Logger log = LoggerFactory.getLogger(AssignmentServiceClient.class);

    private final RestTemplate restTemplate;

    @Value("${services.assignment-service-url}")
    private String assignmentServiceUrl;

    public AssignmentServiceClient(RestTemplate restTemplate) {
        this.restTemplate = restTemplate;
    }

    public void createAssignment(Long complaintId, String category, String priority) {
        try {
            Map<String, Object> request = new HashMap<>();
            request.put("complaintId", complaintId);
            request.put("category", category);
            request.put("priority", priority);
            restTemplate.postForObject(assignmentServiceUrl + "/api/assignments/auto-assign", request, Object.class);
            log.info("Assignment created for complaint: {}", complaintId);
        } catch (Exception e) {
            log.error("Failed to create assignment for complaint {}: {}", complaintId, e.getMessage());
        }
    }
}
