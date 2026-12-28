UPDATE books
SET raw_json = json_set(raw_json, '$.page_updated_date', '2026-12-28')
WHERE id = '0003';
