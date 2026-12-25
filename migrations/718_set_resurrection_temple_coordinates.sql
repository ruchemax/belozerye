INSERT INTO church_geometries (church_id, longitude, latitude, source)
SELECT '011', longitude, latitude + (100.0 / 6371008.8) * (180.0 / 3.141592653589793),
       'Условная точка в 100 м к северу от Воскресенского монастыря.'
FROM place_geometries
WHERE place_id = '00417'
ON CONFLICT (church_id) DO UPDATE SET
  longitude = excluded.longitude,
  latitude = excluded.latitude,
  source = excluded.source;
