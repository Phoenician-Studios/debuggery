package com.example.theater;

import java.sql.Timestamp;
import java.time.Clock;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.stereotype.Component;

@Component
public class GiftCards {
  private final JdbcClient db;
  private final Clock clock;

  public GiftCards(JdbcClient db, Clock clock) {
    this.db = db;
    this.clock = clock;
  }

  public int balance(String card) {
    return db.sql("select balance_cents from gift_cards where code = ?")
        .param(card)
        .query(Integer.class)
        .single();
  }

  /** Takes the money off the card and returns the id of the payment. */
  public int pay(BookingRequest request, int cents) {
    String card = request.giftCard();
    int changed =
        db.sql(
                "update gift_cards set balance_cents = balance_cents - :cents"
                    + " where code = :card and balance_cents >= :cents")
            .param("cents", cents)
            .param("card", card)
            .update();
    if (changed == 0) throw new NotEnoughMoneyException(balance(card));

    var id = new GeneratedKeyHolder();
    db.sql("insert into payments (request, card, amount_cents, paid_at) values (?, ?, ?, ?)")
        .params(request.id(), card, cents, Timestamp.from(clock.instant()))
        .update(id, "id");
    return id.getKey().intValue();
  }

  public void giveBack(BookingRequest request, int cents) {
    db.sql("update gift_cards set balance_cents = balance_cents + ? where code = ?")
        .params(cents, request.giftCard())
        .update();
  }
}
