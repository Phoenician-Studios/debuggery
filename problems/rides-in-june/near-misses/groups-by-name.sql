select station.name, count(ride.id) as rides
from station
left join ride
  on ride.station_id = station.id
  and ride.started_at >= '2026-06-01'
  and ride.started_at < '2026-07-01'
group by station.name
order by rides, station.name;
