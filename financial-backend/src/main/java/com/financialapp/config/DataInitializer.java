package com.financialapp.config;

import com.financialapp.model.Account;
import com.financialapp.model.Transaction;
import com.financialapp.model.User;
import com.financialapp.repository.AccountRepository;
import com.financialapp.repository.TransactionRepository;
import com.financialapp.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Component
public class DataInitializer implements CommandLineRunner {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private AccountRepository accountRepository;

    @Autowired
    private TransactionRepository transactionRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {
        // Check if users already exist
        if (userRepository.count() > 0) {
            System.out.println("Demo users already exist, skipping initialization.");
            return;
        }

        System.out.println("Initializing demo data...");

        // Create Ahmed Hassan
        User ahmed = new User();
        ahmed.setUsername("Ahmed Hassan");
        ahmed.setEmail("ahmed@example.com");
        ahmed.setPassword(passwordEncoder.encode("password123"));
        ahmed.setPhoneNumber("+20 10 1234 5678");
        ahmed.setCreatedAt(LocalDateTime.now());
        ahmed.setUpdatedAt(LocalDateTime.now());
        ahmed = userRepository.save(ahmed);

        // Create Mohannad Kotb
        User mohannad = new User();
        mohannad.setUsername("Mohannad Kotb");
        mohannad.setEmail("mohannd@gmail.com");
        mohannad.setPassword(passwordEncoder.encode("password123"));
        mohannad.setPhoneNumber("+20 10 1234 1234");
        mohannad.setCreatedAt(LocalDateTime.now());
        mohannad.setUpdatedAt(LocalDateTime.now());
        mohannad = userRepository.save(mohannad);

        // Create accounts
        Account ahmedAccount = new Account();
        ahmedAccount.setUserId(ahmed.getId());
        ahmedAccount.setName("Checking Account");
        ahmedAccount.setType("CHECKING");
        ahmedAccount.setCurrency("EGP");
        ahmedAccount.setBalance(new BigDecimal("74747.88"));
        ahmedAccount.setCreatedAt(LocalDateTime.now());
        ahmedAccount = accountRepository.save(ahmedAccount);

        Account mohannadAccount = new Account();
        mohannadAccount.setUserId(mohannad.getId());
        mohannadAccount.setName("Checking Account");
        mohannadAccount.setType("CHECKING");
        mohannadAccount.setCurrency("EGP");
        mohannadAccount.setBalance(new BigDecimal("45230.50"));
        mohannadAccount.setCreatedAt(LocalDateTime.now());
        mohannadAccount = accountRepository.save(mohannadAccount);

        // Create transactions for Ahmed Hassan
        Transaction ahmedTransaction1 = new Transaction();
        ahmedTransaction1.setUserId(ahmed.getId());
        ahmedTransaction1.setAccountId(ahmedAccount.getId());
        ahmedTransaction1.setTxnType("DEBIT");
        ahmedTransaction1.setCategory("Groceries");
        ahmedTransaction1.setAmount(new BigDecimal("2604.70"));
        ahmedTransaction1.setDescription("Whole Foods");
        ahmedTransaction1.setOccurredAt(LocalDateTime.now().minusDays(3));
        transactionRepository.save(ahmedTransaction1);

        Transaction ahmedTransaction2 = new Transaction();
        ahmedTransaction2.setUserId(ahmed.getId());
        ahmedTransaction2.setAccountId(ahmedAccount.getId());
        ahmedTransaction2.setTxnType("DEBIT");
        ahmedTransaction2.setCategory("Transport");
        ahmedTransaction2.setAmount(new BigDecimal("556.63"));
        ahmedTransaction2.setDescription("Uber ride");
        ahmedTransaction2.setOccurredAt(LocalDateTime.now().minusDays(2));
        transactionRepository.save(ahmedTransaction2);

        // Create transactions for Mohannad Kotb
        Transaction mohannadTransaction1 = new Transaction();
        mohannadTransaction1.setUserId(mohannad.getId());
        mohannadTransaction1.setAccountId(mohannadAccount.getId());
        mohannadTransaction1.setTxnType("DEBIT");
        mohannadTransaction1.setCategory("Entertainment");
        mohannadTransaction1.setAmount(new BigDecimal("1200.00"));
        mohannadTransaction1.setDescription("Movie tickets");
        mohannadTransaction1.setOccurredAt(LocalDateTime.now().minusDays(5));
        transactionRepository.save(mohannadTransaction1);

        Transaction mohannadTransaction2 = new Transaction();
        mohannadTransaction2.setUserId(mohannad.getId());
        mohannadTransaction2.setAccountId(mohannadAccount.getId());
        mohannadTransaction2.setTxnType("DEBIT");
        mohannadTransaction2.setCategory("Food");
        mohannadTransaction2.setAmount(new BigDecimal("850.25"));
        mohannadTransaction2.setDescription("Restaurant dinner");
        mohannadTransaction2.setOccurredAt(LocalDateTime.now().minusDays(4));
        transactionRepository.save(mohannadTransaction2);

        Transaction mohannadTransaction3 = new Transaction();
        mohannadTransaction3.setUserId(mohannad.getId());
        mohannadTransaction3.setAccountId(mohannadAccount.getId());
        mohannadTransaction3.setTxnType("DEBIT");
        mohannadTransaction3.setCategory("Shopping");
        mohannadTransaction3.setAmount(new BigDecimal("2100.00"));
        mohannadTransaction3.setDescription("Clothing store");
        mohannadTransaction3.setOccurredAt(LocalDateTime.now().minusDays(1));
        transactionRepository.save(mohannadTransaction3);

        System.out.println("Demo data initialization completed!");
        System.out.println("Users created:");
        System.out.println("1. Ahmed Hassan (ahmed@example.com) - Password: password123");
        System.out.println("2. Mohannad Kotb (mohannd@gmail.com) - Password: password123");
    }
}
