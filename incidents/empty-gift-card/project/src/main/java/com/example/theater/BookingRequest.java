package com.example.theater;

import java.util.List;

/** What the booking page sends. The id is new for every press of the button. */
public record BookingRequest(String id, String giftCard, List<String> seats) {}
