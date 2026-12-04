package com.uth.capstone.repository;

import com.uth.capstone.entity.ClaimRequest;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ClaimRequestRepository extends JpaRepository<ClaimRequest, Integer> {

    @EntityGraph(attributePaths = {"post", "claimant"})
    List<ClaimRequest> findByClaimant_UserIdOrderByCreatedAtDesc(Integer claimantUserId);

    @EntityGraph(attributePaths = {"post", "claimant"})
    List<ClaimRequest> findByPost_PostIdOrderByCreatedAtDesc(Integer postId);

    @EntityGraph(attributePaths = {"post", "claimant"})
    List<ClaimRequest> findByPost_User_UserIdOrderByCreatedAtDesc(Integer authorUserId);

    @EntityGraph(attributePaths = {"post", "claimant", "post.user"})
    Optional<ClaimRequest> findWithDetailsByClaimId(Integer claimId);
}
