package com.resolvenow.assignmentservice.repository;

import com.resolvenow.assignmentservice.entity.Assignment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface AssignmentRepository extends JpaRepository<Assignment, Long> {

    Optional<Assignment> findByComplaintId(Long complaintId);

    List<Assignment> findByAgentId(Long agentId);

    List<Assignment> findByDepartment(String department);

    List<Assignment> findByStatus(Assignment.AssignmentStatus status);

    @Query("SELECT a FROM Assignment a WHERE a.agentId = :agentId AND a.status IN ('ASSIGNED', 'IN_PROGRESS')")
    List<Assignment> findActiveAssignmentsByAgent(Long agentId);

    @Query("SELECT COUNT(a) FROM Assignment a WHERE a.agentId = :agentId AND a.status IN ('ASSIGNED', 'IN_PROGRESS')")
    long countActiveByAgent(Long agentId);

    @Query("SELECT a.agentId, COUNT(a) as cnt FROM Assignment a WHERE a.status IN ('ASSIGNED', 'IN_PROGRESS') GROUP BY a.agentId ORDER BY cnt ASC")
    List<Object[]> findAgentWorkloadRanking();
}
