create table dishes (
  id int primary key,
  name varchar not null,
  price_cents int not null,
  vegetarian boolean not null,
  portions int not null
);

create table translations (
  dish_id int not null references dishes,
  language varchar not null,
  name varchar not null,
  primary key (dish_id, language)
);
