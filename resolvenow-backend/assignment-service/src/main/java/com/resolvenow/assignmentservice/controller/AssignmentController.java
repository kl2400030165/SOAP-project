package com.resolvenow.assignmentservice.controller;

import com.resolvenow.assignmentservice.dto.AssignmentRequest;
import com.resolvenow.assignmentservice.dto.AssignmentResponse;
import com.resolvenow.assignmentservice.dto.UpdateStatusRequest;
import com.resolvenow.assignmentservice.service.AssignmentService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/assignments")
@Tag(name = "Assignment Controller", description = "APIs for complaint assignment management")
public class AssignmentController {

    private final AssignmentService assignmentService;

    public AssignmentController(AssignmentService assignmentService) {
        this.assignmentService = assignmentService;
    }

    @PostMapping({"/auto", "/auto-assign"})
    @Operation(summary = "Auto-assign a complaint based on category")
    public ResponseEntity<AssignmentResponse> autoAssign(
            @RequestBody Map<String, Object> request,
            @RequestHeader(value = "X-User-Id", required = false) String adminId) {
        Long complaintId = Long.parseLong(request.get("complaintId").toString());
        String category = (String) request.get("category");
        Long adminLong = adminId != null ? Long.parseLong(adminId) : null;
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(assignmentService.autoAssign(complaintId, category, adminLong));
    }

    @PostMapping
    @Operation(summary = "Create a manual assignment")
    public ResponseEntity<AssignmentResponse> createAssignment(
            @Valid @RequestBody AssignmentRequest request,
            @RequestHeader(value = "X-User-Id", required = false, defaultValue = "0") String adminId) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(assignmentService.createManualAssignment(request, Long.parseLong(adminId)));
    }

    @GetMapping
    @Operation(summary = "Get all assignments")
    public ResponseEntity<List<AssignmentResponse>> getAllAssignments() {
        return ResponseEntity.ok(assignmentService.getAllAssignments());
    }

    @GetMapping("/complaint/{complaintId}")
    @Operation(summary = "Get assignment by complaint ID")
    public ResponseEntity<AssignmentResponse> getByComplaintId(@PathVariable Long complaintId) {
        return ResponseEntity.ok(assignmentService.getAssignmentByComplaintId(complaintId));
    }

    @GetMapping("/agent/{agentId}")
    @Operation(summary = "Get assignments for an agent")
    public ResponseEntity<List<AssignmentResponse>> getByAgentId(@PathVariable Long agentId) {
        return ResponseEntity.ok(assignmentService.getAssignmentsByAgent(agentId));
    }

    @GetMapping("/department/{department}")
    @Operation(summary = "Get assignments for a department")
    public ResponseEntity<List<AssignmentResponse>> getByDepartment(@PathVariable String department) {
        return ResponseEntity.ok(assignmentService.getAssignmentsByDepartment(department));
    }

    @RequestMapping(value = "/{id}/status", method = {RequestMethod.PATCH, RequestMethod.PUT})
    @Operation(summary = "Update assignment status")
    public ResponseEntity<AssignmentResponse> updateStatus(
            @PathVariable Long id,
            @RequestBody UpdateStatusRequest request) {
        return ResponseEntity.ok(assignmentService.updateStatus(id, request));
    }
}
