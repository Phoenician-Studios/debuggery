package com.example.climbing;

import org.springframework.beans.BeanUtils;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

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
    if (!email.equals(changes.getEmail())) {
      throw new ResponseStatusException(HttpStatus.FORBIDDEN);
    }
    BeanUtils.copyProperties(changes, member, "email");
    return members.save(member);
  }
}
