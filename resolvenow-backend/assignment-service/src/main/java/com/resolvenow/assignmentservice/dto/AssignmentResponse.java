package com.resolvenow.assignmentservice.dto;

import com.resolvenow.assignmentservice.entity.Assignment;
import java.time.LocalDateTime;

public class AssignmentResponse {
    private Long id;
    private Long complaintId;
    private Long agentId;
    private String agentName;
    private String agentEmail;
    private String department;
    private String complaintCategory;
    private Assignment.AssignmentStatus status;
    private String notes;
    private Long assignedBy;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private LocalDateTime resolvedAt;

    public AssignmentResponse() {}

    public AssignmentResponse(Long id, Long complaintId, Long agentId, String agentName, String agentEmail,
                              String department, String complaintCategory, Assignment.AssignmentStatus status,
                              String notes, Long assignedBy, LocalDateTime createdAt, LocalDateTime updatedAt,
                              LocalDateTime resolvedAt) {
        this.id = id;
        this.complaintId = complaintId;
        this.agentId = agentId;
        this.agentName = agentName;
        this.agentEmail = agentEmail;
        this.department = department;
        this.complaintCategory = complaintCategory;
        this.status = status;
        this.notes = notes;
        this.assignedBy = assignedBy;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
        this.resolvedAt = resolvedAt;
    }

    public static Builder builder() {
        return new Builder();
    }

    public static class Builder {
        private Long id;
        private Long complaintId;
        private Long agentId;
        private String agentName;
        private String agentEmail;
        private String department;
        private String complaintCategory;
        private Assignment.AssignmentStatus status;
        private String notes;
        private Long assignedBy;
        private LocalDateTime createdAt;
        private LocalDateTime updatedAt;
        private LocalDateTime resolvedAt;

        public Builder id(Long id) { this.id = id; return this; }
        public Builder complaintId(Long complaintId) { this.complaintId = complaintId; return this; }
        public Builder agentId(Long agentId) { this.agentId = agentId; return this; }
        public Builder agentName(String agentName) { this.agentName = agentName; return this; }
        public Builder agentEmail(String agentEmail) { this.agentEmail = agentEmail; return this; }
        public Builder department(String department) { this.department = department; return this; }
        public Builder complaintCategory(String complaintCategory) { this.complaintCategory = complaintCategory; return this; }
        public Builder status(Assignment.AssignmentStatus status) { this.status = status; return this; }
        public Builder notes(String notes) { this.notes = notes; return this; }
        public Builder assignedBy(Long assignedBy) { this.assignedBy = assignedBy; return this; }
        public Builder createdAt(LocalDateTime createdAt) { this.createdAt = createdAt; return this; }
        public Builder updatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; return this; }
        public Builder resolvedAt(LocalDateTime resolvedAt) { this.resolvedAt = resolvedAt; return this; }

        public AssignmentResponse build() {
            return new AssignmentResponse(id, complaintId, agentId, agentName, agentEmail,
                    department, complaintCategory, status, notes, assignedBy, createdAt, updatedAt, resolvedAt);
        }
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getComplaintId() { return complaintId; }
    public void setComplaintId(Long complaintId) { this.complaintId = complaintId; }

    public Long getAgentId() { return agentId; }
    public void setAgentId(Long agentId) { this.agentId = agentId; }

    public String getAgentName() { return agentName; }
    public void setAgentName(String agentName) { this.agentName = agentName; }

    public String getAgentEmail() { return agentEmail; }
    public void setAgentEmail(String agentEmail) { this.agentEmail = agentEmail; }

    public String getDepartment() { return department; }
    public void setDepartment(String department) { this.department = department; }

    public String getComplaintCategory() { return complaintCategory; }
    public void setComplaintCategory(String complaintCategory) { this.complaintCategory = complaintCategory; }

    public Assignment.AssignmentStatus getStatus() { return status; }
    public void setStatus(Assignment.AssignmentStatus status) { this.status = status; }

    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }

    public Long getAssignedBy() { return assignedBy; }
    public void setAssignedBy(Long assignedBy) { this.assignedBy = assignedBy; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }

    public LocalDateTime getResolvedAt() { return resolvedAt; }
    public void setResolvedAt(LocalDateTime resolvedAt) { this.resolvedAt = resolvedAt; }
}
