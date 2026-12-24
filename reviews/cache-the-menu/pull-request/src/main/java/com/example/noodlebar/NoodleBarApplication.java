package com.example.noodlebar;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cache.annotation.EnableCaching;

@SpringBootApplication
@EnableCaching
public class NoodleBarApplication {
  public static void main(String[] args) {
    SpringApplication.run(NoodleBarApplication.class, args);
  }
}
