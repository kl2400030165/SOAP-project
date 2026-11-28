package com.resolvenow.complaintservice.controller;

import com.resolvenow.complaintservice.dto.*;
import com.resolvenow.complaintservice.service.ComplaintService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/complaints")
@Tag(name = "Complaints", description = "Complaint/Ticket management endpoints")
public class ComplaintController {

    private final ComplaintService complaintService;

    public ComplaintController(ComplaintService complaintService) {
        this.complaintService = complaintService;
    }

    @PostMapping
    @Operation(summary = "Create a new complaint/ticket")
    public ResponseEntity<ComplaintResponse> createComplaint(
            @Valid @RequestBody ComplaintRequest request,
            @RequestHeader(value = "X-User-Id", defaultValue = "1") Long userId,
            @RequestHeader(value = "X-User-Name", defaultValue = "User") String userName,
            @RequestHeader(value = "X-User-Email", required = false) String userEmail) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(complaintService.createComplaint(request, userId, userName, userEmail));
    }

    @GetMapping
    @Operation(summary = "Get all complaints (ADMIN/AGENT)")
    public ResponseEntity<List<ComplaintResponse>> getAllComplaints() {
        return ResponseEntity.ok(complaintService.getAllComplaints());
    }

    @GetMapping("/my")
    @Operation(summary = "Get complaints for the current user")
    public ResponseEntity<List<ComplaintResponse>> getMyComplaints(
            @RequestHeader(value = "X-User-Id", defaultValue = "1") Long userId) {
        return ResponseEntity.ok(complaintService.getComplaintsByUserId(userId));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get complaint by ID")
    public ResponseEntity<ComplaintResponse> getComplaintById(@PathVariable Long id) {
        return ResponseEntity.ok(complaintService.getComplaintById(id));
    }

    @RequestMapping(value = "/{id}/status", method = {RequestMethod.PUT, RequestMethod.PATCH})
    @Operation(summary = "Update complaint status")
    public ResponseEntity<ComplaintResponse> updateStatus(
            @PathVariable Long id,
            @Valid @RequestBody StatusUpdateRequest request,
            @RequestHeader(value = "X-User-Role", defaultValue = "ADMIN") String userRole) {
        return ResponseEntity.ok(complaintService.updateStatus(id, request, userRole));
    }

    @RequestMapping(value = "/{id}/assign", method = {RequestMethod.PUT, RequestMethod.PATCH})
    @Operation(summary = "Update assignment on complaint (called by Assignment Service)")
    public ResponseEntity<ComplaintResponse> updateAssignment(
            @PathVariable Long id,
            @RequestParam(required = false) String department,
            @RequestParam(required = false) Long agentId,
            @RequestParam(required = false) String agentName,
            @RequestBody(required = false) Map<String, Object> body) {
        if (body != null) {
            if (department == null && body.containsKey("department")) {
                department = (String) body.get("department");
            }
            if (agentName == null && body.containsKey("agentName")) {
                agentName = (String) body.get("agentName");
            }
            if (agentId == null && body.containsKey("agentId") && body.get("agentId") != null) {
                agentId = Long.parseLong(body.get("agentId").toString());
            }
        }
        return ResponseEntity.ok(complaintService.updateAssignment(id, department, agentId, agentName));
    }

    @GetMapping("/stats")
    @Operation(summary = "Get complaint statistics")
    public ResponseEntity<ComplaintStatsDto> getStats() {
        return ResponseEntity.ok(complaintService.getStats());
    }

    @GetMapping(value = "/stream", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    @Operation(summary = "SSE stream for real-time complaint updates")
    public SseEmitter streamComplaints(@RequestParam(defaultValue = "global") String clientId) {
        return complaintService.subscribe(clientId);
    }
}
