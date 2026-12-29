select station.name, count(ride.id) as rides
from station
left join ride
  on ride.station_id = station.id
  and extract(month from ride.started_at) = 6
group by station.id
order by rides, station.name;
