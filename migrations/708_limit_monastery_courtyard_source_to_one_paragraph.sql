UPDATE fragments
SET raw_json = json_set(raw_json, '$.source_context_paragraph_only', json('true'))
WHERE id = '0005-0417' AND book_id = '0005';
