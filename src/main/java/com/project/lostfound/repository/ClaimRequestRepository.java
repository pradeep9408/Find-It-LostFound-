package com.project.lostfound.repository;

import com.project.lostfound.entity.ClaimRequest;
import com.project.lostfound.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ClaimRequestRepository extends JpaRepository<ClaimRequest, Long> {

    List<ClaimRequest> findByClaimant(User claimant);
}
