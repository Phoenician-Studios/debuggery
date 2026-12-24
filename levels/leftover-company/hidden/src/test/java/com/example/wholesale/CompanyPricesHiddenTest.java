package com.example.wholesale;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest
@AutoConfigureMockMvc
class CompanyPricesHiddenTest {
  @Autowired MockMvc mvc;

  @BeforeEach
  void startWithACleanThread() {
    CurrentCompany.clear();
  }

  @Test
  void aCompanySeesItsOwnPrice() throws Exception {
    mvc.perform(get("/prices/olive-oil").header("X-Company", "corner-deli"))
        .andExpect(content().string("3900"));
  }

  @Test
  void aVisitorSeesThePublicPriceAfterACompanysRequestWorked() throws Exception {
    mvc.perform(post("/orders?sku=olive-oil&quantity=2").header("X-Company", "harbor-foods"))
        .andExpect(content().string("6200"));

    mvc.perform(get("/prices/olive-oil")).andExpect(content().string("4200"));
  }

  @Test
  void aVisitorSeesThePublicPriceAfterAnyFailure() throws Exception {
    try {
      mvc.perform(post("/orders?sku=sea-salt&quantity=6").header("X-Company", "harbor-foods"));
    } catch (Exception expected) {
      // There are only 5 in stock.
    }

    mvc.perform(get("/prices/olive-oil")).andExpect(content().string("4200"));
  }
}
