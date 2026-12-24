package com.example.climbing;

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

  public Member update(String email, ProfileForm form) {
    Member member = members.find(email);
    member.setDisplayName(form.displayName());
    member.setCity(form.city());
    return members.save(member);
  }
}
