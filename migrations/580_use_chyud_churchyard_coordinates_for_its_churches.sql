INSERT INTO church_geometries (church_id, longitude, latitude, source)
SELECT churches.id, place_geometries.longitude, place_geometries.latitude,
       'Координаты Чюдского погоста, база «Белозерский уезд», NasPunkt, OBJECTID 284.'
FROM churches
JOIN place_geometries ON place_geometries.place_id = churches.location_place_id
WHERE churches.id IN ('021', '022') AND churches.location_place_id = '00461';
