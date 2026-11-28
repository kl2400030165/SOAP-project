package com.resolvenow.complaintservice.repository;

import com.resolvenow.complaintservice.entity.Complaint;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ComplaintRepository extends JpaRepository<Complaint, Long> {
    List<Complaint> findByUserIdOrderByCreatedAtDesc(Long userId);
    List<Complaint> findByStatusOrderByCreatedAtDesc(Complaint.Status status);
    List<Complaint> findByAssignedDepartmentOrderByCreatedAtDesc(String department);
    List<Complaint> findAllByOrderByCreatedAtDesc();
    long countByStatus(Complaint.Status status);

    @Query("SELECT c FROM Complaint c WHERE c.assignedAgentId = :agentId ORDER BY c.createdAt DESC")
    List<Complaint> findByAssignedAgentId(Long agentId);
}
