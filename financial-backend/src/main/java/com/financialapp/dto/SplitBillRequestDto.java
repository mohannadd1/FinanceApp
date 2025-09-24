package com.financialapp.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class SplitBillRequestDto {
    
    @NotNull
    private Long transactionId;
    
    @NotNull
    private Long recipientId;
    
    @NotBlank
    @Size(max = 255)
    private String description;
    
    @NotNull
    @DecimalMin(value = "0.01", inclusive = true)
    private BigDecimal amount;
    
    @NotNull
    @DecimalMin(value = "0.01", inclusive = true)
    private BigDecimal splitAmount;
    
    private LocalDateTime createdAt;
    private String status;
    private String requesterName;
    private String recipientName;

    // Constructors
    public SplitBillRequestDto() {}

    public SplitBillRequestDto(Long transactionId, Long recipientId, String description, 
                              BigDecimal amount, BigDecimal splitAmount) {
        this.transactionId = transactionId;
        this.recipientId = recipientId;
        this.description = description;
        this.amount = amount;
        this.splitAmount = splitAmount;
    }

    // Getters and Setters
    public Long getTransactionId() {
        return transactionId;
    }

    public void setTransactionId(Long transactionId) {
        this.transactionId = transactionId;
    }

    public Long getRecipientId() {
        return recipientId;
    }

    public void setRecipientId(Long recipientId) {
        this.recipientId = recipientId;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public BigDecimal getAmount() {
        return amount;
    }

    public void setAmount(BigDecimal amount) {
        this.amount = amount;
    }

    public BigDecimal getSplitAmount() {
        return splitAmount;
    }

    public void setSplitAmount(BigDecimal splitAmount) {
        this.splitAmount = splitAmount;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public String getRequesterName() {
        return requesterName;
    }

    public void setRequesterName(String requesterName) {
        this.requesterName = requesterName;
    }

    public String getRecipientName() {
        return recipientName;
    }

    public void setRecipientName(String recipientName) {
        this.recipientName = recipientName;
    }
}
