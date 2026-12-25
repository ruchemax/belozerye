INSERT INTO place_geometries (place_id, longitude, latitude)
VALUES ('00417', 37.92950444444444, 59.11835194444444)
ON CONFLICT (place_id) DO UPDATE SET
  longitude = excluded.longitude,
  latitude = excluded.latitude;
