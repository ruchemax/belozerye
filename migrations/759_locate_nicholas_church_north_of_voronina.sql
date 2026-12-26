UPDATE place_geometries
SET latitude = 59.02722453716663
WHERE place_id = '00483'
  AND latitude = 59.0281222387072;

INSERT INTO church_geometries (church_id, longitude, latitude, source)
VALUES (
  '027',
  38.02169637583395,
  59.0281222387072,
  '100 m north of Voronina Monastery coordinates'
)
ON CONFLICT (church_id) DO UPDATE SET
  longitude = excluded.longitude,
  latitude = excluded.latitude,
  source = excluded.source;
