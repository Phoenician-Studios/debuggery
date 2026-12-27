create table station (
  id int primary key,
  name text not null
);

create table ride (
  id int primary key,
  -- where the ride started
  station_id int not null
    references station,
  started_at timestamptz not null
);
