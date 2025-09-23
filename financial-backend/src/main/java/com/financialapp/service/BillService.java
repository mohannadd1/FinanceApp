package com.financialapp.service;

import com.financialapp.model.Account;
import com.financialapp.model.Transaction;
import com.financialapp.repository.AccountRepository;
import com.financialapp.repository.TransactionRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
public class BillService {
    
    @Autowired
    private AccountRepository accountRepository;
    
    @Autowired
    private TransactionRepository transactionRepository;

    @Transactional
    public Transaction processBillPayment(Long userId, Long accountId, String billName, String company, Double amount, String category) {
        // Get account
        Account account = accountRepository.findById(accountId)
            .orElseThrow(() -> new RuntimeException("Account not found"));

        // Verify ownership
        if (!account.getUserId().equals(userId)) {
            throw new RuntimeException("You can only pay bills from your own accounts");
        }

        // Check sufficient funds
        BigDecimal billAmount = BigDecimal.valueOf(amount);
        if (account.getBalance().compareTo(billAmount) < 0) {
            throw new RuntimeException("Insufficient funds");
        }

        // Update account balance
        account.setBalance(account.getBalance().subtract(billAmount));
        accountRepository.save(account);

        // Create transaction record
        Transaction transaction = new Transaction(
            userId,
            accountId,
            "DEBIT",
            category != null ? category : "Bills",
            billAmount,
            "Bill payment: " + billName + " - " + company
        );

        return transactionRepository.save(transaction);
    }

    public List<Transaction> getBillPaymentHistory(Long userId) {
        // Get all transactions that are bill payments (not just "Bills" category)
        return transactionRepository.findByUserIdAndTxnType(userId, "DEBIT")
            .stream()
            .filter(t -> t.getDescription().contains("Bill payment:"))
            .collect(java.util.stream.Collectors.toList());
    }
}
