UPDATE book_documents
SET html = REPLACE(html, 'Село Ильинское, Болшой [Большой] Двор тож', 'Село Ильинское, Болшой Двор тож')
WHERE book_id = '0005';

UPDATE mentions
SET source_name = REPLACE(source_name, 'Болшой [Большой] Двор', 'Болшой Двор'),
    historical_name_override = REPLACE(historical_name_override, 'Большой Двор', 'Болшой Двор')
WHERE id = '0005-0092-0001' AND place_id = '00014';

UPDATE place_names
SET name = 'Болшой Двор'
WHERE id = '00014-0003' AND place_id = '00014';
