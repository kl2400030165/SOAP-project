package com.resolvenow.assignmentservice.dto;

import jakarta.validation.constraints.NotNull;

public class AssignmentRequest {
    @NotNull(message = "Complaint ID is required")
    private Long complaintId;

    @NotNull(message = "Agent ID is required")
    private Long agentId;

    @NotNull(message = "Agent name is required")
    private String agentName;

    @NotNull(message = "Agent email is required")
    private String agentEmail;

    @NotNull(message = "Department is required")
    private String department;

    @NotNull(message = "Complaint category is required")
    private String complaintCategory;

    private String notes;

    public AssignmentRequest() {}

    public AssignmentRequest(Long complaintId, Long agentId, String agentName, String agentEmail,
                             String department, String complaintCategory, String notes) {
        this.complaintId = complaintId;
        this.agentId = agentId;
        this.agentName = agentName;
        this.agentEmail = agentEmail;
        this.department = department;
        this.complaintCategory = complaintCategory;
        this.notes = notes;
    }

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

    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
}
