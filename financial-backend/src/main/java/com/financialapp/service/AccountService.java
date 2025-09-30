package com.financialapp.service;

import com.financialapp.model.Account;
import com.financialapp.model.User;
import com.financialapp.repository.AccountRepository;
import com.financialapp.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class AccountService {
    
    @Autowired
    private AccountRepository accountRepository;
    
    @Autowired
    private UserRepository userRepository;

    public List<Account> getAccountsByUserId(Long userId) {
        return accountRepository.findByUserId(userId);
    }

    public Account getAccountById(Long accountId) {
        return accountRepository.findById(accountId).orElse(null);
    }
    
    public Long getUserIdByEmail(String email) {
        Optional<User> userOpt = userRepository.findByEmail(email);
        return userOpt.isPresent() ? userOpt.get().getId() : null;
    }
}
