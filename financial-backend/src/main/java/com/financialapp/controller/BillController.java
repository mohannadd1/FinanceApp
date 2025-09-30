package com.financialapp.controller;

import com.financialapp.model.Transaction;
import com.financialapp.service.BillService;
import com.financialapp.service.TransactionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/bills")
@CrossOrigin(origins = "*")
public class BillController {
    
    @Autowired
    private BillService billService;
    
    @Autowired
    private TransactionService transactionService;

    @PostMapping("/pay")
    public ResponseEntity<Map<String, Object>> payBill(
            @RequestBody Map<String, Object> billPaymentRequest,
            Authentication authentication) {
        try {
            // Get userId from the authenticated user
            String userEmail = authentication.getName();
            Long userId = transactionService.getUserIdByEmail(userEmail);
            
            String billName = (String) billPaymentRequest.get("billName");
            String company = (String) billPaymentRequest.get("company");
            Double amount = ((Number) billPaymentRequest.get("amount")).doubleValue();
            String category = (String) billPaymentRequest.get("category");
            Long accountId = ((Number) billPaymentRequest.get("accountId")).longValue();
            
            Transaction transaction = billService.processBillPayment(userId, accountId, billName, company, amount, category);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Bill payment completed successfully");
            response.put("transactionId", transaction.getId());
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", e.getMessage());
            
            return ResponseEntity.badRequest().body(response);
        }
    }

    @GetMapping("/history")
    public ResponseEntity<List<Transaction>> getBillPaymentHistory(Authentication authentication) {
        try {
            // Get userId from the authenticated user
            String userEmail = authentication.getName();
            Long userId = transactionService.getUserIdByEmail(userEmail);
            List<Transaction> transactions = billService.getBillPaymentHistory(userId);
            return ResponseEntity.ok(transactions);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }
}

