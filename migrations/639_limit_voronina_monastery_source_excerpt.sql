UPDATE book_documents
SET html = REPLACE(html,
  '<section id="0005-0203" class="record place-record">',
  '<section id="0005-0203" class="record place-record" data-embed-record-only>')
WHERE book_id = '0005';
