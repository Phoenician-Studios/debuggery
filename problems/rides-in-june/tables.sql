create table station (
  id int primary key,
  name text not null
);

create table ride (
  id int primary key,
  station_id int not null references station, -- where the ride started
  started_at timestamptz not null
);
