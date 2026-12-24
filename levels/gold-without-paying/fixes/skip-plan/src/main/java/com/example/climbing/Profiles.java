package com.example.climbing;

import org.springframework.beans.BeanUtils;
import org.springframework.stereotype.Service;

@Service
public class Profiles {
  private final Members members;

  public Profiles(Members members) {
    this.members = members;
  }

  public Member find(String email) {
    return members.find(email);
  }

  public Member update(String email, Member changes) {
    Member member = members.find(email);
    BeanUtils.copyProperties(changes, member, "email", "plan");
    return members.save(member);
  }
}
