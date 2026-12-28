DELETE FROM place_geometries
WHERE place_id = '00506'
  AND EXISTS (SELECT 1 FROM places WHERE id = '00506' AND name = 'Долинская');
