package com.example.wholesale;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.test.web.servlet.MockMvc;

/** MockMvc handles every request on the test's own thread, as a server does with a reused one. */
@SpringBootTest
@AutoConfigureMockMvc
class CompanyPricesTest {
  @Autowired MockMvc mvc;

  @Test
  void aVisitorSeesThePublicPriceAfterACompanysOrderFailed() throws Exception {
    orderWithATypo();

    mvc.perform(get("/prices/olive-oil")).andExpect(content().string("4200"));
  }

  /** The request may end in an error page or an exception. Both count as a failed order. */
  private void orderWithATypo() {
    try {
      mvc.perform(
          post("/orders?sku=olive-oyl&quantity=2").header("X-Company", "harbor-foods"));
    } catch (Exception expected) {
      // The order can't succeed. What matters is the request after it.
    }
  }
}
