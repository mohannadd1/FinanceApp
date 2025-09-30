package com.financialapp.controller;

import com.financialapp.dto.ContactDto;
import com.financialapp.dto.NotificationDto;
import com.financialapp.dto.SplitBillRequestDto;
import com.financialapp.model.User;
import com.financialapp.repository.UserRepository;
import com.financialapp.service.SplitBillService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/split-bills")
@CrossOrigin(origins = "*")
public class SplitBillController {
    
    @Autowired
    private SplitBillService splitBillService;
    
    @Autowired
    private UserRepository userRepository;

    @PostMapping("/create")
    public ResponseEntity<Map<String, Object>> createSplitBillRequest(
            @RequestBody Map<String, Object> request,
            Authentication authentication) {
        try {
            Long transactionId = Long.valueOf(request.get("transactionId").toString());
            @SuppressWarnings("unchecked")
            List<Long> recipientIds = (List<Long>) request.get("recipientIds");
            BigDecimal totalAmount = new BigDecimal(request.get("totalAmount").toString());
            
            String userEmail = authentication.getName();
            Long userId = getUserIdByEmail(userEmail);
            
            SplitBillRequestDto result = splitBillService.createSplitBillRequest(
                userId, transactionId, recipientIds, totalAmount);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Split bill requests created successfully");
            response.put("data", result);
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(response);
        }
    }

    @GetMapping("/pending")
    public ResponseEntity<Map<String, Object>> getPendingRequests(Authentication authentication) {
        try {
            String userEmail = authentication.getName();
            Long userId = getUserIdByEmail(userEmail);
            List<SplitBillRequestDto> requests = splitBillService.getPendingRequestsForUser(userId);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("data", requests);
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(response);
        }
    }

    @GetMapping("/all")
    public ResponseEntity<Map<String, Object>> getAllRequests(Authentication authentication) {
        try {
            String userEmail = authentication.getName();
            Long userId = getUserIdByEmail(userEmail);
            List<SplitBillRequestDto> requests = splitBillService.getAllRequestsForUser(userId);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("data", requests);
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(response);
        }
    }

    @PostMapping("/respond/{requestId}")
    public ResponseEntity<Map<String, Object>> respondToRequest(
            @PathVariable Long requestId,
            @RequestBody Map<String, String> request,
            Authentication authentication) {
        try {
            String response = request.get("response");
            String userEmail = authentication.getName();
            Long userId = getUserIdByEmail(userEmail);
            
            SplitBillRequestDto result = splitBillService.respondToSplitBillRequest(
                requestId, userId, response);
            
            Map<String, Object> responseMap = new HashMap<>();
            responseMap.put("success", true);
            responseMap.put("message", "Response recorded successfully");
            responseMap.put("data", result);
            
            return ResponseEntity.ok(responseMap);
        } catch (Exception e) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(response);
        }
    }

    @GetMapping("/contacts")
    public ResponseEntity<Map<String, Object>> getContacts(Authentication authentication) {
        try {
            String userEmail = authentication.getName();
            System.out.println("Getting contacts for user: " + userEmail);
            Long userId = getUserIdByEmail(userEmail);
            System.out.println("User ID: " + userId);
            List<ContactDto> contacts = splitBillService.getContactsForUser(userId);
            System.out.println("Found " + contacts.size() + " contacts");
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("data", contacts);
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            System.err.println("Error getting contacts: " + e.getMessage());
            e.printStackTrace();
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(response);
        }
    }

    @GetMapping("/notifications")
    public ResponseEntity<Map<String, Object>> getNotifications(Authentication authentication) {
        try {
            String userEmail = authentication.getName();
            Long userId = getUserIdByEmail(userEmail);
            List<NotificationDto> notifications = splitBillService.getNotificationsForUser(userId);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("data", notifications);
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(response);
        }
    }

    @PostMapping("/notifications/{notificationId}/read")
    public ResponseEntity<Map<String, Object>> markNotificationAsRead(
            @PathVariable Long notificationId,
            Authentication authentication) {
        try {
            String userEmail = authentication.getName();
            Long userId = getUserIdByEmail(userEmail);
            splitBillService.markNotificationAsRead(notificationId, userId);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Notification marked as read");
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(response);
        }
    }

    private Long getUserIdByEmail(String email) {
        Optional<User> userOpt = userRepository.findByEmail(email);
        if (userOpt.isPresent()) {
            return userOpt.get().getId();
        }
        throw new RuntimeException("User not found");
    }
}
