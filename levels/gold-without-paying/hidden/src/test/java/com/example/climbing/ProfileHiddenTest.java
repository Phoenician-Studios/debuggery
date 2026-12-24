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
class ProfileHiddenTest {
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
  void theNameAndTheCityAreSaved() throws Exception {
    send(
        """
        {"email": "mika@example.com", "displayName": "Mika R.", "city": "Boulder",
         "plan": "basic", "guestPasses": 1}
        """);

    mvc.perform(get("/me").header("X-Member", EMAIL))
        .andExpect(jsonPath("$.displayName").value("Mika R."))
        .andExpect(jsonPath("$.city").value("Boulder"));
  }

  @Test
  void savingAProfileDoesNotAddGuestPasses() throws Exception {
    send(
        """
        {"email": "mika@example.com", "displayName": "Mika", "city": "Tucson",
         "plan": "basic", "guestPasses": 50}
        """);

    mvc.perform(get("/me").header("X-Member", EMAIL))
        .andExpect(jsonPath("$.guestPasses").value(1));
  }

  @Test
  void theProfilePageStillGetsThePlan() throws Exception {
    mvc.perform(get("/me").header("X-Member", EMAIL)).andExpect(jsonPath("$.plan").value("basic"));
  }

  private void send(String json) throws Exception {
    mvc.perform(
        put("/me").header("X-Member", EMAIL).contentType(MediaType.APPLICATION_JSON).content(json));
  }
}
