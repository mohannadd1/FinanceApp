package com.financialapp.controller;

import com.financialapp.dto.TransferRequest;
import com.financialapp.model.Transfer;
import com.financialapp.service.TransferService;
import com.financialapp.service.TransactionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/transfers")
@CrossOrigin(origins = "*")
public class TransferController {
    
    @Autowired
    private TransferService transferService;
    
    @Autowired
    private TransactionService transactionService;

    @PostMapping
    public ResponseEntity<Map<String, Object>> transferMoney(
            @RequestBody TransferRequest transferRequest,
            Authentication authentication) {
        try {
            // Get userId from the authenticated user
            String userEmail = authentication.getName();
            Long userId = transactionService.getUserIdByEmail(userEmail);
            
            Transfer transfer = transferService.processTransfer(userId, transferRequest);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Transfer completed successfully");
            response.put("transferId", transfer.getId());
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", e.getMessage());
            
            return ResponseEntity.badRequest().body(response);
        }
    }
}
