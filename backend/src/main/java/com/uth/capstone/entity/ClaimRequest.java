package com.uth.capstone.entity;

import com.uth.capstone.enums.ClaimStatus;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

/**
 * Entity ánh xạ bảng ClaimRequest (Yêu cầu nhận lại đồ thất lạc) trong cơ sở dữ liệu MySQL (uth_find_db).
 */
@Entity
@Table(name = "ClaimRequest")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ClaimRequest {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "ClaimID", nullable = false)
    private Integer claimId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "PostID", nullable = false)
    private ItemPost post;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "ClaimantUserID", nullable = false)
    private User claimant;

    @Column(name = "ProofDescription", nullable = false, columnDefinition = "TEXT")
    private String proofDescription;

    @Column(name = "ProofAttachmentUrl", length = 500)
    private String proofAttachmentUrl;

    @Enumerated(EnumType.STRING)
    @Column(
            name = "Status",
            nullable = false,
            columnDefinition = "enum('SUBMITTED','ACCEPTED','REJECTED')"
    )
    @Builder.Default
    private ClaimStatus status = ClaimStatus.SUBMITTED;

    @Column(name = "ProcessedAt")
    private LocalDateTime processedAt;

    @Column(name = "CreatedAt", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        if (this.createdAt == null) {
            this.createdAt = LocalDateTime.now();
        }
        if (this.status == null) {
            this.status = ClaimStatus.SUBMITTED;
        }
    }
}
