package com.resolvenow.complaintservice.service;

import com.resolvenow.complaintservice.client.AssignmentServiceClient;
import com.resolvenow.complaintservice.client.NotificationServiceClient;
import com.resolvenow.complaintservice.dto.*;
import com.resolvenow.complaintservice.entity.Complaint;
import com.resolvenow.complaintservice.exception.ComplaintNotFoundException;
import com.resolvenow.complaintservice.repository.ComplaintRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.io.IOException;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.stream.Collectors;

@Service
@Transactional
public class ComplaintService {

    private final ComplaintRepository complaintRepository;
    private final AssignmentServiceClient assignmentServiceClient;
    private final NotificationServiceClient notificationServiceClient;

    private final Map<String, List<SseEmitter>> emitters = new ConcurrentHashMap<>();

    public ComplaintService(ComplaintRepository complaintRepository,
                            AssignmentServiceClient assignmentServiceClient,
                            NotificationServiceClient notificationServiceClient) {
        this.complaintRepository = complaintRepository;
        this.assignmentServiceClient = assignmentServiceClient;
        this.notificationServiceClient = notificationServiceClient;
    }

    public ComplaintResponse createComplaint(ComplaintRequest request, Long userId, String userName, String userEmail) {
        Complaint complaint = new Complaint();
        complaint.setTitle(request.getTitle());
        complaint.setDescription(request.getDescription());
        complaint.setCategory(Complaint.Category.valueOf(request.getCategory().toUpperCase()));
        complaint.setPriority(Complaint.Priority.valueOf(request.getPriority().toUpperCase()));
        complaint.setStatus(Complaint.Status.OPEN);
        complaint.setUserId(userId);
        complaint.setUserName(userName);
        complaint.setUserEmail(userEmail);

        Complaint saved = complaintRepository.save(complaint);

        // Async inter-service calls
        assignmentServiceClient.createAssignment(saved.getId(), saved.getCategory().name(), saved.getPriority().name());
        notificationServiceClient.sendNotification(
            userId,
            "Ticket Created",
            "Your ticket '" + saved.getTitle() + "' has been submitted successfully. Reference ID: #" + saved.getId(),
            "TICKET_CREATED",
            saved.getId()
        );

        broadcastUpdate(mapToResponse(saved));
        return mapToResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<ComplaintResponse> getAllComplaints() {
        return complaintRepository.findAllByOrderByCreatedAtDesc()
                .stream().map(this::mapToResponse).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<ComplaintResponse> getComplaintsByUserId(Long userId) {
        return complaintRepository.findByUserIdOrderByCreatedAtDesc(userId)
                .stream().map(this::mapToResponse).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public ComplaintResponse getComplaintById(Long id) {
        Complaint complaint = complaintRepository.findById(id)
                .orElseThrow(() -> new ComplaintNotFoundException("Complaint not found: " + id));
        return mapToResponse(complaint);
    }

    public ComplaintResponse updateStatus(Long id, StatusUpdateRequest request, String updatedByRole) {
        Complaint complaint = complaintRepository.findById(id)
                .orElseThrow(() -> new ComplaintNotFoundException("Complaint not found: " + id));

        Complaint.Status newStatus = Complaint.Status.valueOf(request.getStatus().toUpperCase());
        complaint.setStatus(newStatus);
        if (request.getResolutionNote() != null && !request.getResolutionNote().isBlank()) {
            complaint.setResolutionNote(request.getResolutionNote());
        }

        Complaint updated = complaintRepository.save(complaint);

        // Notify user
        notificationServiceClient.sendNotification(
            updated.getUserId(),
            "Ticket Status Updated",
            "Your ticket '#" + updated.getId() + " - " + updated.getTitle() + "' status changed to " + newStatus.name(),
            "TICKET_UPDATED",
            updated.getId()
        );

        broadcastUpdate(mapToResponse(updated));
        return mapToResponse(updated);
    }

    public ComplaintResponse updateAssignment(Long complaintId, String department, Long agentId, String agentName) {
        Complaint complaint = complaintRepository.findById(complaintId)
                .orElseThrow(() -> new ComplaintNotFoundException("Complaint not found: " + complaintId));

        complaint.setAssignedDepartment(department);
        complaint.setAssignedAgentId(agentId);
        complaint.setAssignedAgentName(agentName);
        if (complaint.getStatus() == Complaint.Status.OPEN) {
            complaint.setStatus(Complaint.Status.IN_PROGRESS);
        }

        Complaint updated = complaintRepository.save(complaint);

        notificationServiceClient.sendNotification(
            updated.getUserId(),
            "Ticket Assigned",
            "Your ticket '#" + updated.getId() + "' has been assigned to " + department + " department.",
            "TICKET_ASSIGNED",
            updated.getId()
        );

        broadcastUpdate(mapToResponse(updated));
        return mapToResponse(updated);
    }

    @Transactional(readOnly = true)
    public ComplaintStatsDto getStats() {
        ComplaintStatsDto stats = new ComplaintStatsDto();
        stats.setTotal(complaintRepository.count());
        stats.setOpen(complaintRepository.countByStatus(Complaint.Status.OPEN));
        stats.setInProgress(complaintRepository.countByStatus(Complaint.Status.IN_PROGRESS));
        stats.setResolved(complaintRepository.countByStatus(Complaint.Status.RESOLVED));
        stats.setClosed(complaintRepository.countByStatus(Complaint.Status.CLOSED));
        stats.setEscalated(complaintRepository.countByStatus(Complaint.Status.ESCALATED));
        return stats;
    }

    public SseEmitter subscribe(String clientId) {
        SseEmitter emitter = new SseEmitter(Long.MAX_VALUE);
        emitters.computeIfAbsent(clientId, k -> new ArrayList<>()).add(emitter);

        emitter.onCompletion(() -> removeEmitter(clientId, emitter));
        emitter.onTimeout(() -> removeEmitter(clientId, emitter));
        emitter.onError(e -> removeEmitter(clientId, emitter));

        try {
            emitter.send(SseEmitter.event().name("connected").data("Connected to complaint stream"));
        } catch (IOException e) {
            emitter.complete();
        }
        return emitter;
    }

    private void removeEmitter(String clientId, SseEmitter emitter) {
        List<SseEmitter> clientEmitters = emitters.get(clientId);
        if (clientEmitters != null) {
            clientEmitters.remove(emitter);
        }
    }

    private void broadcastUpdate(ComplaintResponse response) {
        emitters.forEach((clientId, clientEmitters) -> {
            List<SseEmitter> toRemove = new ArrayList<>();
            clientEmitters.forEach(emitter -> {
                try {
                    emitter.send(SseEmitter.event().name("complaint-update").data(response));
                } catch (IOException e) {
                    toRemove.add(emitter);
                }
            });
            clientEmitters.removeAll(toRemove);
        });
    }

    private ComplaintResponse mapToResponse(Complaint complaint) {
        ComplaintResponse response = new ComplaintResponse();
        response.setId(complaint.getId());
        response.setTitle(complaint.getTitle());
        response.setDescription(complaint.getDescription());
        response.setCategory(complaint.getCategory().name());
        response.setPriority(complaint.getPriority().name());
        response.setStatus(complaint.getStatus().name());
        response.setUserId(complaint.getUserId());
        response.setUserName(complaint.getUserName());
        response.setUserEmail(complaint.getUserEmail());
        response.setAssignedDepartment(complaint.getAssignedDepartment());
        response.setAssignedAgentId(complaint.getAssignedAgentId());
        response.setAssignedAgentName(complaint.getAssignedAgentName());
        response.setCreatedAt(complaint.getCreatedAt());
        response.setUpdatedAt(complaint.getUpdatedAt());
        response.setResolvedAt(complaint.getResolvedAt());
        response.setResolutionNote(complaint.getResolutionNote());
        return response;
    }
}
