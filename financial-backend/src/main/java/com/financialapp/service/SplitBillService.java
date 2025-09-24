package com.financialapp.service;

import com.financialapp.dto.ContactDto;
import com.financialapp.dto.NotificationDto;
import com.financialapp.dto.SplitBillRequestDto;
import com.financialapp.model.*;
import com.financialapp.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class SplitBillService {
    
    @Autowired
    private SplitBillRequestRepository splitBillRequestRepository;
    
    @Autowired
    private NotificationRepository notificationRepository;
    
    @Autowired
    private UserRepository userRepository;
    
    @Autowired
    private TransactionRepository transactionRepository;

    @Autowired
    private AccountRepository accountRepository;

    @Transactional
    public SplitBillRequestDto createSplitBillRequest(Long requesterId, Long transactionId, 
                                                     List<Long> recipientIds, BigDecimal totalAmount) {
        // Get the transaction
        Transaction transaction = transactionRepository.findById(transactionId)
            .orElseThrow(() -> new RuntimeException("Transaction not found"));
        
        // Verify the transaction belongs to the requester
        if (!transaction.getUserId().equals(requesterId)) {
            throw new RuntimeException("You can only split your own transactions");
        }
        
        // Calculate split amount per person
        BigDecimal splitAmount = totalAmount.divide(BigDecimal.valueOf(recipientIds.size() + 1), 2, java.math.RoundingMode.HALF_UP);
        
        // Create split bill requests for each recipient
        for (Long recipientId : recipientIds) {
            // Check if recipient exists
            if (!userRepository.existsById(recipientId)) {
                throw new RuntimeException("Recipient not found");
            }
            
            // Create split bill request
            SplitBillRequest splitRequest = new SplitBillRequest(
                requesterId,
                recipientId,
                transactionId,
                "Split bill: " + transaction.getDescription(),
                totalAmount,
                splitAmount
            );
            
            splitBillRequestRepository.save(splitRequest);
            
            // Create notification for recipient
            createSplitBillNotification(recipientId, requesterId, splitAmount, transaction.getDescription());
        }
        
        // Return the first request as a sample (in real implementation, you might want to return all)
        List<SplitBillRequest> requests = splitBillRequestRepository.findByRequesterId(requesterId);
        SplitBillRequest firstRequest = requests.stream()
            .filter(req -> recipientIds.contains(req.getRecipientId()))
            .findFirst()
            .orElseThrow(() -> new RuntimeException("Failed to create split bill request"));
        
        return convertToDto(firstRequest);
    }

    public List<SplitBillRequestDto> getPendingRequestsForUser(Long userId) {
        List<SplitBillRequest> requests = splitBillRequestRepository.findPendingRequestsForUser(userId);
        return requests.stream()
            .map(this::convertToDto)
            .collect(Collectors.toList());
    }

    public List<SplitBillRequestDto> getAllRequestsForUser(Long userId) {
        List<SplitBillRequest> requests = splitBillRequestRepository.findAllRequestsForUser(userId);
        return requests.stream()
            .map(this::convertToDto)
            .collect(Collectors.toList());
    }

    @Transactional
    public SplitBillRequestDto respondToSplitBillRequest(Long requestId, Long userId, String response) {
        SplitBillRequest request = splitBillRequestRepository.findById(requestId)
            .orElseThrow(() -> new RuntimeException("Split bill request not found"));
        
        // Verify the user is the recipient
        if (!request.getRecipientId().equals(userId)) {
            throw new RuntimeException("You can only respond to requests sent to you");
        }
        
        // Update request status
        if ("ACCEPT".equalsIgnoreCase(response)) {
            request.setStatus(SplitBillStatus.ACCEPTED);
            // Deduct split amount from recipient's checking account and create a transaction
            // Find recipient accounts and choose a checking account; fallback to first account
            java.util.List<Account> recipientAccounts = accountRepository.findByUserId(userId);
            if (recipientAccounts.isEmpty()) {
                throw new RuntimeException("No account found for recipient");
            }
            Account debitAccount = recipientAccounts.stream()
                .filter(acc -> acc.getType() != null && acc.getType().equalsIgnoreCase("checking"))
                .findFirst()
                .orElse(recipientAccounts.get(0));

            // Ensure sufficient funds
            if (debitAccount.getBalance().compareTo(request.getSplitAmount()) < 0) {
                throw new RuntimeException("Insufficient funds to accept split bill");
            }

            // Deduct
            debitAccount.setBalance(debitAccount.getBalance().subtract(request.getSplitAmount()));
            accountRepository.save(debitAccount);

            // Record transaction for recipient
            Transaction recipientTxn = new Transaction(
                userId,
                debitAccount.getId(),
                "DEBIT",
                "Split Bill",
                request.getSplitAmount(),
                "Split bill accepted: " + request.getDescription()
            );
            transactionRepository.save(recipientTxn);
        } else if ("DECLINE".equalsIgnoreCase(response)) {
            request.setStatus(SplitBillStatus.DECLINED);
        } else {
            throw new RuntimeException("Invalid response. Use 'ACCEPT' or 'DECLINE'");
        }
        
        request.setRespondedAt(LocalDateTime.now());
        splitBillRequestRepository.save(request);
        
        // Create notification for requester
        createResponseNotification(request.getRequesterId(), userId, response, request.getSplitAmount());
        
        return convertToDto(request);
    }

    public List<ContactDto> getContactsForUser(Long userId) {
        // Get all users except the current user
        List<User> users = userRepository.findAll().stream()
            .filter(user -> !user.getId().equals(userId))
            .collect(Collectors.toList());
        
        return users.stream()
            .map(user -> new ContactDto(
                user.getId(),
                user.getUsernameField(),
                user.getEmail(),
                user.getPhoneNumber(),
                true // All users in our system are registered
            ))
            .collect(Collectors.toList());
    }

    public List<NotificationDto> getNotificationsForUser(Long userId) {
        List<Notification> notifications = notificationRepository.findByUserIdOrderByCreatedAtDesc(userId);
        return notifications.stream()
            .map(this::convertNotificationToDto)
            .collect(Collectors.toList());
    }

    @Transactional
    public void markNotificationAsRead(Long notificationId, Long userId) {
        Notification notification = notificationRepository.findById(notificationId)
            .orElseThrow(() -> new RuntimeException("Notification not found"));
        
        if (!notification.getUserId().equals(userId)) {
            throw new RuntimeException("You can only mark your own notifications as read");
        }
        
        notification.setIsRead(true);
        notificationRepository.save(notification);
    }

    private void createSplitBillNotification(Long recipientId, Long requesterId, BigDecimal amount, String description) {
        User requester = userRepository.findById(requesterId)
            .orElseThrow(() -> new RuntimeException("Requester not found"));
        
        Notification notification = new Notification(
            recipientId,
            "Split Bill Request",
            String.format("%s wants to split a bill with you. Amount: EGP %.2f - %s", 
                         requester.getUsernameField(), amount.doubleValue(), description),
            NotificationType.SPLIT_BILL_REQUEST,
            NotificationPriority.MEDIUM
        );
        
        notificationRepository.save(notification);
    }

    private void createResponseNotification(Long requesterId, Long responderId, String response, BigDecimal amount) {
        User responder = userRepository.findById(responderId)
            .orElseThrow(() -> new RuntimeException("Responder not found"));
        
        String message = response.equalsIgnoreCase("ACCEPT") 
            ? String.format("%s accepted your split bill request for EGP %.2f", responder.getUsernameField(), amount.doubleValue())
            : String.format("%s declined your split bill request for EGP %.2f", responder.getUsernameField(), amount.doubleValue());
        
        Notification notification = new Notification(
            requesterId,
            "Split Bill Response",
            message,
            NotificationType.SPLIT_BILL_REQUEST,
            NotificationPriority.MEDIUM
        );
        
        notificationRepository.save(notification);
    }

    private SplitBillRequestDto convertToDto(SplitBillRequest request) {
        SplitBillRequestDto dto = new SplitBillRequestDto();
        dto.setTransactionId(request.getTransactionId());
        dto.setRecipientId(request.getRecipientId());
        dto.setDescription(request.getDescription());
        dto.setAmount(request.getAmount());
        dto.setSplitAmount(request.getSplitAmount());
        dto.setCreatedAt(request.getCreatedAt());
        dto.setStatus(request.getStatus().toString());
        
        // Get user names
        User requester = userRepository.findById(request.getRequesterId()).orElse(null);
        User recipient = userRepository.findById(request.getRecipientId()).orElse(null);
        
        if (requester != null) {
            dto.setRequesterName(requester.getUsernameField());
        }
        if (recipient != null) {
            dto.setRecipientName(recipient.getUsernameField());
        }
        
        return dto;
    }

    private NotificationDto convertNotificationToDto(Notification notification) {
        NotificationDto dto = new NotificationDto();
        dto.setId(notification.getId());
        dto.setTitle(notification.getTitle());
        dto.setMessage(notification.getMessage());
        dto.setType(notification.getType().toString());
        dto.setPriority(notification.getPriority().toString());
        dto.setIsRead(notification.getIsRead());
        dto.setCreatedAt(notification.getCreatedAt());
        dto.setReadAt(notification.getReadAt());
        dto.setActionUrl(notification.getActionUrl());
        dto.setRelatedId(notification.getRelatedId());
        return dto;
    }
}
