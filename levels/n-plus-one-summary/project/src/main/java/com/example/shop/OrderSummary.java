package com.example.shop;

public record OrderSummary(long orderId, String customerName, int lineCount, int totalCents) {}
