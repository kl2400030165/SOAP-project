package com.resolvenow.assignmentservice.service;

import com.resolvenow.assignmentservice.dto.AssignmentRequest;
import com.resolvenow.assignmentservice.dto.AssignmentResponse;
import com.resolvenow.assignmentservice.dto.UpdateStatusRequest;
import com.resolvenow.assignmentservice.entity.Assignment;
import com.resolvenow.assignmentservice.repository.AssignmentRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestTemplate;

import java.time.LocalDateTime;
import java.util.*;

@Service
public class AssignmentService {

    private static final Logger log = LoggerFactory.getLogger(AssignmentService.class);

    private final AssignmentRepository assignmentRepository;
    private final RestTemplate restTemplate;

    public AssignmentService(AssignmentRepository assignmentRepository, RestTemplate restTemplate) {
        this.assignmentRepository = assignmentRepository;
        this.restTemplate = restTemplate;
    }

    // Department routing rules based on complaint category
    private static final Map<String, String> CATEGORY_DEPARTMENT_MAP = new HashMap<>();
    private static final Map<String, List<AgentInfo>> DEPARTMENT_AGENTS = new HashMap<>();

    static {
        CATEGORY_DEPARTMENT_MAP.put("TECHNICAL", "IT_SUPPORT");
        CATEGORY_DEPARTMENT_MAP.put("BILLING", "FINANCE");
        CATEGORY_DEPARTMENT_MAP.put("GENERAL", "CUSTOMER_SERVICE");
        CATEGORY_DEPARTMENT_MAP.put("PRODUCT", "PRODUCT_TEAM");
        CATEGORY_DEPARTMENT_MAP.put("SERVICE", "CUSTOMER_SERVICE");
        CATEGORY_DEPARTMENT_MAP.put("OTHER", "GENERAL_SUPPORT");

        // Predefined agent pool per department
        DEPARTMENT_AGENTS.put("IT_SUPPORT", Arrays.asList(
                new AgentInfo(101L, "Alice Chen", "alice.chen@resolvenow.com"),
                new AgentInfo(102L, "Bob Kumar", "bob.kumar@resolvenow.com")
        ));
        DEPARTMENT_AGENTS.put("FINANCE", Arrays.asList(
                new AgentInfo(103L, "Carol Smith", "carol.smith@resolvenow.com"),
                new AgentInfo(104L, "David Lee", "david.lee@resolvenow.com")
        ));
        DEPARTMENT_AGENTS.put("CUSTOMER_SERVICE", Arrays.asList(
                new AgentInfo(105L, "Eva Martinez", "eva.martinez@resolvenow.com"),
                new AgentInfo(106L, "Frank Wilson", "frank.wilson@resolvenow.com")
        ));
        DEPARTMENT_AGENTS.put("PRODUCT_TEAM", Arrays.asList(
                new AgentInfo(107L, "Grace Liu", "grace.liu@resolvenow.com"),
                new AgentInfo(108L, "Hank Brown", "hank.brown@resolvenow.com")
        ));
        DEPARTMENT_AGENTS.put("GENERAL_SUPPORT", Arrays.asList(
                new AgentInfo(109L, "Iris Johnson", "iris.johnson@resolvenow.com"),
                new AgentInfo(110L, "Jack Davis", "jack.davis@resolvenow.com")
        ));
    }

    @Transactional
    public AssignmentResponse autoAssign(Long complaintId, String category, Long adminId) {
        log.info("Auto-assigning complaint {} with category {}", complaintId, category);

        // Check if already assigned
        Optional<Assignment> existing = assignmentRepository.findByComplaintId(complaintId);
        if (existing.isPresent()) {
            log.warn("Complaint {} already assigned", complaintId);
            return toResponse(existing.get());
        }

        String department = CATEGORY_DEPARTMENT_MAP.getOrDefault(
                category != null ? category.toUpperCase() : "OTHER", "GENERAL_SUPPORT");

        AgentInfo agent = selectLeastLoadedAgent(department);

        Assignment assignment = Assignment.builder()
                .complaintId(complaintId)
                .agentId(agent.id)
                .agentName(agent.name)
                .agentEmail(agent.email)
                .department(department)
                .complaintCategory(category)
                .status(Assignment.AssignmentStatus.ASSIGNED)
                .assignedBy(adminId != null ? adminId : 0L)
                .notes("Auto-assigned based on category: " + category)
                .build();

        Assignment saved = assignmentRepository.save(assignment);
        log.info("Complaint {} assigned to agent {} ({})", complaintId, agent.name, agent.id);

        // Notify complaint service async
        notifyComplaintService(complaintId, agent.name, department);

        return toResponse(saved);
    }

    @Transactional
    public AssignmentResponse createManualAssignment(AssignmentRequest request, Long adminId) {
        Optional<Assignment> existing = assignmentRepository.findByComplaintId(request.getComplaintId());
        if (existing.isPresent()) {
            Assignment a = existing.get();
            a.setAgentId(request.getAgentId());
            a.setAgentName(request.getAgentName());
            a.setAgentEmail(request.getAgentEmail());
            a.setDepartment(request.getDepartment());
            a.setStatus(Assignment.AssignmentStatus.REASSIGNED);
            a.setNotes(request.getNotes());
            return toResponse(assignmentRepository.save(a));
        }

        Assignment assignment = Assignment.builder()
                .complaintId(request.getComplaintId())
                .agentId(request.getAgentId())
                .agentName(request.getAgentName())
                .agentEmail(request.getAgentEmail())
                .department(request.getDepartment())
                .complaintCategory(request.getComplaintCategory())
                .status(Assignment.AssignmentStatus.ASSIGNED)
                .assignedBy(adminId)
                .notes(request.getNotes())
                .build();

        return toResponse(assignmentRepository.save(assignment));
    }

    public List<AssignmentResponse> getAllAssignments() {
        return assignmentRepository.findAll().stream().map(this::toResponse).toList();
    }

    public AssignmentResponse getAssignmentById(Long id) {
        return assignmentRepository.findById(id)
                .map(this::toResponse)
                .orElseThrow(() -> new RuntimeException("Assignment not found with id: " + id));
    }

    public AssignmentResponse getAssignmentByComplaintId(Long complaintId) {
        return assignmentRepository.findByComplaintId(complaintId)
                .map(this::toResponse)
                .orElseThrow(() -> new RuntimeException("No assignment found for complaint: " + complaintId));
    }

    public List<AssignmentResponse> getAssignmentsByAgent(Long agentId) {
        return assignmentRepository.findByAgentId(agentId).stream().map(this::toResponse).toList();
    }

    public List<AssignmentResponse> getAssignmentsByDepartment(String department) {
        return assignmentRepository.findByDepartment(department).stream().map(this::toResponse).toList();
    }

    @Transactional
    public AssignmentResponse updateStatus(Long id, UpdateStatusRequest request) {
        Assignment assignment = assignmentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Assignment not found: " + id));

        Assignment.AssignmentStatus newStatus = Assignment.AssignmentStatus.valueOf(request.getStatus().toUpperCase());
        assignment.setStatus(newStatus);

        if (request.getNotes() != null) {
            assignment.setNotes(request.getNotes());
        }

        if (newStatus == Assignment.AssignmentStatus.RESOLVED) {
            assignment.setResolvedAt(LocalDateTime.now());
        }

        return toResponse(assignmentRepository.save(assignment));
    }

    @Transactional
    public void deleteAssignment(Long id) {
        assignmentRepository.deleteById(id);
    }

    private AgentInfo selectLeastLoadedAgent(String department) {
        List<AgentInfo> agents = DEPARTMENT_AGENTS.getOrDefault(department,
                DEPARTMENT_AGENTS.get("GENERAL_SUPPORT"));

        AgentInfo leastLoaded = agents.get(0);
        long minLoad = Long.MAX_VALUE;

        for (AgentInfo agent : agents) {
            long load = assignmentRepository.countActiveByAgent(agent.id);
            if (load < minLoad) {
                minLoad = load;
                leastLoaded = agent;
            }
        }
        return leastLoaded;
    }

    @Async
    protected void notifyComplaintService(Long complaintId, String agentName, String department) {
        try {
            String url = "http://complaint-service/api/complaints/" + complaintId + "/assign";
            Map<String, Object> body = new HashMap<>();
            body.put("agentName", agentName);
            body.put("department", department);
            restTemplate.put(url, body);
            log.info("Notified complaint service about assignment for complaint {}", complaintId);
        } catch (Exception e) {
            log.warn("Could not notify complaint service: {}", e.getMessage());
        }
    }

    private AssignmentResponse toResponse(Assignment a) {
        return AssignmentResponse.builder()
                .id(a.getId())
                .complaintId(a.getComplaintId())
                .agentId(a.getAgentId())
                .agentName(a.getAgentName())
                .agentEmail(a.getAgentEmail())
                .department(a.getDepartment())
                .complaintCategory(a.getComplaintCategory())
                .status(a.getStatus())
                .notes(a.getNotes())
                .assignedBy(a.getAssignedBy())
                .createdAt(a.getCreatedAt())
                .updatedAt(a.getUpdatedAt())
                .resolvedAt(a.getResolvedAt())
                .build();
    }

    // Inner agent info class
    public static class AgentInfo {
        public final Long id;
        public final String name;
        public final String email;

        public AgentInfo(Long id, String name, String email) {
            this.id = id;
            this.name = name;
            this.email = email;
        }
    }
}
