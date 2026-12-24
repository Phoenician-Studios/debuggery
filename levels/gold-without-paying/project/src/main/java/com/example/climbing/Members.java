package com.example.climbing;

import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.stereotype.Repository;

@Repository
public class Members {
  private final Map<String, Member> byEmail = new ConcurrentHashMap<>();

  public Member find(String email) {
    return byEmail.get(email);
  }

  public Member save(Member member) {
    byEmail.put(member.getEmail(), member);
    return member;
  }
}
