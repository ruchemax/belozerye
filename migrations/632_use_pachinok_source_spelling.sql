UPDATE book_documents
SET html = REPLACE(html, 'Деревня Пачинок [Починок]', 'Деревня Пачинок')
WHERE book_id = '0005';

UPDATE mentions
SET source_name = REPLACE(source_name, 'Пачинок [Починок]', 'Пачинок'),
    historical_name_override = REPLACE(historical_name_override, 'Починок', 'Пачинок')
WHERE id = '0005-0145-0001' AND place_id = '00075';

UPDATE place_names
SET name = 'Пачинок'
WHERE id = '00075-0001' AND place_id = '00075';

UPDATE places
SET name = 'Пачинок'
WHERE id = '00075';
