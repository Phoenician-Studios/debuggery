package com.example.climbing;

import java.util.Set;
import org.springframework.beans.BeanUtils;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class Profiles {
  private static final Set<String> PLANS = Set.of("basic", "gold");

  private final Members members;

  public Profiles(Members members) {
    this.members = members;
  }

  public Member find(String email) {
    return members.find(email);
  }

  public Member update(String email, Member changes) {
    Member member = members.find(email);
    if (!PLANS.contains(changes.getPlan())) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
    }
    BeanUtils.copyProperties(changes, member, "email");
    return members.save(member);
  }
}
