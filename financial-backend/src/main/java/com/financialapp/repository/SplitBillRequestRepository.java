package com.financialapp.repository;

import com.financialapp.model.SplitBillRequest;
import com.financialapp.model.SplitBillStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface SplitBillRequestRepository extends JpaRepository<SplitBillRequest, Long> {
    
    List<SplitBillRequest> findByRecipientIdAndStatus(Long recipientId, SplitBillStatus status);
    
    List<SplitBillRequest> findByRequesterId(Long requesterId);
    
    List<SplitBillRequest> findByRecipientId(Long recipientId);
    
    @Query("SELECT s FROM SplitBillRequest s WHERE s.recipientId = :userId AND s.status = 'PENDING'")
    List<SplitBillRequest> findPendingRequestsForUser(@Param("userId") Long userId);
    
    @Query("SELECT s FROM SplitBillRequest s WHERE s.requesterId = :userId OR s.recipientId = :userId")
    List<SplitBillRequest> findAllRequestsForUser(@Param("userId") Long userId);
}
