package com.financialapp.service;

import com.financialapp.dto.TransferRequest;
import com.financialapp.model.Account;
import com.financialapp.model.Transfer;
import com.financialapp.model.Transaction;
import com.financialapp.model.User;
import com.financialapp.repository.AccountRepository;
import com.financialapp.repository.TransferRepository;
import com.financialapp.repository.TransactionRepository;
import com.financialapp.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class TransferService {
    
    @Autowired
    private AccountRepository accountRepository;
    
    @Autowired
    private TransferRepository transferRepository;
    
    @Autowired
    private TransactionRepository transactionRepository;
    
    @Autowired
    private UserRepository userRepository;

    @Transactional
    public Transfer processTransfer(Long userId, TransferRequest transferRequest) {
        // Get accounts
        Account fromAccount = accountRepository.findById(transferRequest.getFromAccountId())
            .orElseThrow(() -> new RuntimeException("From account not found"));
        
        Account toAccount = accountRepository.findById(transferRequest.getToAccountId())
            .orElseThrow(() -> new RuntimeException("To account not found"));

        // Verify ownership
        if (!fromAccount.getUserId().equals(userId)) {
            throw new RuntimeException("You can only transfer from your own accounts");
        }

        // Check sufficient funds
        if (fromAccount.getBalance().compareTo(transferRequest.getAmount()) < 0) {
            throw new RuntimeException("Insufficient funds");
        }

        // Check same account
        if (fromAccount.getId().equals(toAccount.getId())) {
            throw new RuntimeException("Cannot transfer to the same account");
        }

        // Update balances
        fromAccount.setBalance(fromAccount.getBalance().subtract(transferRequest.getAmount()));
        toAccount.setBalance(toAccount.getBalance().add(transferRequest.getAmount()));

        // Save accounts
        accountRepository.save(fromAccount);
        accountRepository.save(toAccount);

        // Create transfer record
        Transfer transfer = new Transfer(
            userId,
            transferRequest.getFromAccountId(),
            transferRequest.getToAccountId(),
            transferRequest.getAmount(),
            transferRequest.getDescription()
        );

        transfer = transferRepository.save(transfer);

        // Get sender and receiver names
        User sender = userRepository.findById(userId).orElseThrow(() -> new RuntimeException("Sender not found"));
        User receiver = userRepository.findById(toAccount.getUserId()).orElseThrow(() -> new RuntimeException("Receiver not found"));
        
        // Create transaction records for both sender and receiver
        
        // DEBIT transaction for sender (money going out)
        Transaction debitTransaction = new Transaction(
            userId, // sender's user ID
            fromAccount.getId(),
            "DEBIT",
            "Transfer",
            transferRequest.getAmount(),
            "Transfer to " + receiver.getUsernameField()
        );
        transactionRepository.save(debitTransaction);
        
        // CREDIT transaction for receiver (money coming in)
        Transaction creditTransaction = new Transaction(
            toAccount.getUserId(), // receiver's user ID
            toAccount.getId(),
            "CREDIT",
            "Transfer",
            transferRequest.getAmount(),
            "Transfer from " + sender.getUsernameField()
        );
        transactionRepository.save(creditTransaction);

        return transfer;
    }
}
