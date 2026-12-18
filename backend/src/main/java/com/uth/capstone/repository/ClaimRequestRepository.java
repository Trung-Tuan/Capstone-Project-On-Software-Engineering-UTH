package com.uth.capstone.repository;

import com.uth.capstone.entity.ClaimRequest;
import com.uth.capstone.enums.ClaimStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ClaimRequestRepository extends JpaRepository<ClaimRequest, Integer> {

    @Query("""
            SELECT DISTINCT c
            FROM ClaimRequest c
            JOIN FETCH c.post p
            JOIN FETCH p.user
            JOIN FETCH p.location
            LEFT JOIN FETCH p.images
            JOIN FETCH c.claimant
            WHERE c.claimId = :claimId
            """)
    Optional<ClaimRequest> findWithDetailsByClaimId(@Param("claimId") Integer claimId);

    @Query("""
            SELECT DISTINCT c
            FROM ClaimRequest c
            JOIN FETCH c.post p
            JOIN FETCH p.user
            JOIN FETCH p.location
            LEFT JOIN FETCH p.images
            JOIN FETCH c.claimant cl
            WHERE cl.userId = :claimantUserId
            ORDER BY c.claimId DESC
            """)
    List<ClaimRequest> findAllByClaimantUserId(@Param("claimantUserId") Integer claimantUserId);

    @Query("""
            SELECT DISTINCT c
            FROM ClaimRequest c
            JOIN FETCH c.post p
            JOIN FETCH p.user author
            JOIN FETCH p.location
            LEFT JOIN FETCH p.images
            JOIN FETCH c.claimant
            WHERE author.userId = :authorUserId
            ORDER BY c.claimId DESC
            """)
    List<ClaimRequest> findAllByPostAuthorUserId(@Param("authorUserId") Integer authorUserId);

    @Query("""
            SELECT DISTINCT c
            FROM ClaimRequest c
            JOIN FETCH c.post p
            JOIN FETCH p.user
            JOIN FETCH p.location
            LEFT JOIN FETCH p.images
            JOIN FETCH c.claimant
            ORDER BY c.claimId DESC
            """)
    List<ClaimRequest> findAllWithDetailsOrderByClaimIdDesc();

    boolean existsByPostPostIdAndClaimantUserIdAndStatus(
            Integer postId,
            Integer claimantUserId,
            ClaimStatus status
    );

    List<ClaimRequest> findByPostPostIdAndStatus(Integer postId, ClaimStatus status);
}
