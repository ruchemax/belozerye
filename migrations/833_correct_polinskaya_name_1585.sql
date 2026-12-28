UPDATE places SET name = 'Полинская'
WHERE id = '00506' AND name = 'Долинская';

UPDATE place_names SET name = 'Полинская'
WHERE id = '00506-0001' AND place_id = '00506' AND name = 'Долинская';

UPDATE mentions SET source_name = 'Деревня Полинская'
WHERE id = '0003-0065-0001' AND place_id = '00506' AND source_name = 'Деревня Долинская';

UPDATE book_documents
SET html = replace(html, 'Деревня Долинская', 'Деревня Полинская')
WHERE book_id = '0003';
