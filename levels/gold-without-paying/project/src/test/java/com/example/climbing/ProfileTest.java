package com.example.climbing;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest
@AutoConfigureMockMvc
class ProfileTest {
  private static final String EMAIL = "mika@example.com";

  @Autowired MockMvc mvc;
  @Autowired Members members;

  @BeforeEach
  void aMemberOnTheBasicPlan() {
    Member mika = new Member();
    mika.setEmail(EMAIL);
    mika.setDisplayName("Mika");
    mika.setCity("Tucson");
    mika.setPlan("basic");
    mika.setGuestPasses(1);
    members.save(mika);
  }

  @Test
  void savingAProfileDoesNotChangeThePlan() throws Exception {
    send(
        """
        {"email": "mika@example.com", "displayName": "Mika R.", "city": "Tucson",
         "plan": "gold", "guestPasses": 1}
        """);

    mvc.perform(get("/me").header("X-Member", EMAIL)).andExpect(jsonPath("$.plan").value("basic"));
  }

  private void send(String json) throws Exception {
    mvc.perform(
        put("/me").header("X-Member", EMAIL).contentType(MediaType.APPLICATION_JSON).content(json));
  }
}
