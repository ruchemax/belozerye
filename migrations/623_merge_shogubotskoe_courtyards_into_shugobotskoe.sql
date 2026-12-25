DELETE FROM place_name_states WHERE place_id = '00480';

UPDATE mentions
SET place_id = '00397'
WHERE place_id = '00480';

UPDATE fragments
SET raw_json = json_set(raw_json, '$.merge_with_previous', json('true'))
WHERE id = '0005-0403' AND book_id = '0005';

UPDATE book_documents
SET html = REPLACE(html, '/places/00480/', '/places/00397/')
WHERE INSTR(html, '/places/00480/') > 0;

DELETE FROM place_names WHERE place_id = '00480';
DELETE FROM place_geometries WHERE place_id = '00480';
DELETE FROM places WHERE id = '00480';
