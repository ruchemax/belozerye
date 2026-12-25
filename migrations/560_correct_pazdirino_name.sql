UPDATE book_documents
SET html = REPLACE(html, 'Паздирили [Паздирино?]', 'Паздириль [Паздирино]')
WHERE book_id = '0005';

UPDATE mentions
SET source_name = 'Деревня Паздириль [Паздирино]'
WHERE id = '0005-0354-0001' AND place_id = '00431';

UPDATE place_names
SET name = 'Паздирино'
WHERE id = '00431-0001' AND place_id = '00431';

UPDATE places
SET name = 'Паздирино'
WHERE id = '00431';
