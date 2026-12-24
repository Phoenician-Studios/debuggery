create table gift_cards (
  code varchar(20) primary key,
  loaded_cents integer not null,
  balance_cents integer not null check (balance_cents >= 0)
);

create table payments (
  id integer generated always as identity primary key,
  request varchar(20) not null,
  card varchar(20) not null references gift_cards,
  amount_cents integer not null,
  paid_at timestamp not null
);

create table bookings (
  payment_id integer primary key references payments,
  request varchar(20) not null,
  seats varchar(40) not null,
  booked_at timestamp not null
);

create table seats (
  name varchar(4) primary key,
  payment_id integer references payments
);
