/** Every site is in a country on UTC all year, so times have no zone. */
export const schema = `
  create table sites (
    id integer primary key,
    name text not null,
    opened_on date not null
  );

  create table charging_sessions (
    id bigint generated always as identity primary key,
    site_id integer not null references sites,
    charger integer not null,
    started_at timestamp not null,
    ended_at timestamp not null,
    kwh numeric not null,
    tariff text not null
  );

  create index sessions_by_site_and_start on charging_sessions (site_id, started_at);
  create index sessions_by_start on charging_sessions (started_at);
`;
