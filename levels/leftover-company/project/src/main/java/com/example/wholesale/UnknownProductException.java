package com.example.wholesale;

public class UnknownProductException extends RuntimeException {
  public UnknownProductException(String sku) {
    super("No product with the code " + sku);
  }
}
