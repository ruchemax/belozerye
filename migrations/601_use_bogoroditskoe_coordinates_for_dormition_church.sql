INSERT INTO church_geometries (church_id, longitude, latitude, source)
SELECT churches.id, place_geometries.longitude, place_geometries.latitude,
       'Координаты села Богородицкое. ' || place_geometries.location_note
FROM churches
JOIN place_geometries ON place_geometries.place_id = churches.location_place_id
WHERE churches.id = '013' AND churches.location_place_id = '00463';
