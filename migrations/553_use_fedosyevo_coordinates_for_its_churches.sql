INSERT INTO church_geometries (church_id, longitude, latitude, source)
SELECT churches.id, place_geometries.longitude, place_geometries.latitude,
       'Координаты села Федосьево, база «Белозерский уезд», NasPunkt, OBJECTID 144.'
FROM churches
JOIN place_geometries ON place_geometries.place_id = churches.location_place_id
WHERE churches.id IN ('019', '020') AND churches.location_place_id = '00412';
