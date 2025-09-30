package com.financialapp.service;

import com.financialapp.model.Transaction;
import com.financialapp.model.User;
import com.financialapp.repository.TransactionRepository;
import com.financialapp.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class TransactionService {
    
    @Autowired
    private TransactionRepository transactionRepository;
    
    @Autowired
    private UserRepository userRepository;

    public List<Transaction> getTransactionsByUserId(Long userId) {
        // Return all transactions for the user
        return transactionRepository.findByUserId(userId);
    }
    
    public Long getUserIdByEmail(String email) {
        Optional<User> userOpt = userRepository.findByEmail(email);
        return userOpt.isPresent() ? userOpt.get().getId() : null;
    }
}
