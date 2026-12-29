select station.name, count(ride.id) as rides
from station
left join ride
  on ride.station_id = station.id
  and ride.started_at between '2026-06-01' and '2026-06-30'
group by station.id
order by rides, station.name;
