UPDATE book_documents
SET html = REPLACE(html,
  '<a id="0005-0418" class="place-mention place-name" href="../../places/00496/" target="_top">манастырской дворец коровей и конюшенной один</a>',
  '<span id="0005-0418">манастырской дворец коровей и конюшенной один</span>')
WHERE book_id = '0005';

DELETE FROM place_name_states WHERE place_id = '00496';
DELETE FROM place_names WHERE place_id = '00496';
DELETE FROM mentions WHERE id = '0005-0418-0001' AND place_id = '00496';
DELETE FROM fragments WHERE id = '0005-0418' AND book_id = '0005';
DELETE FROM place_geometries WHERE place_id = '00496';
DELETE FROM places WHERE id = '00496';
