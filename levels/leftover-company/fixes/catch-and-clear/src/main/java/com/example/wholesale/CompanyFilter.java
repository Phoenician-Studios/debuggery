package com.example.wholesale;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

/** The gateway checks who is signed in and passes their company on in a header. */
@Component
public class CompanyFilter extends OncePerRequestFilter {
  @Override
  protected void doFilterInternal(
      HttpServletRequest request, HttpServletResponse response, FilterChain chain)
      throws ServletException, IOException {
    String company = request.getHeader("X-Company");
    if (company != null) {
      CurrentCompany.set(company);
    }
    try {
      chain.doFilter(request, response);
    } catch (RuntimeException e) {
      CurrentCompany.clear();
      throw e;
    }
    CurrentCompany.clear();
  }
}
