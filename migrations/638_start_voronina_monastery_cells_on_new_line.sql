UPDATE book_documents
SET html = REPLACE(html,
  'святые ворота згорели. Да на монастыре пять келей ветхи,',
  'святые ворота згорели.</p>' || char(10) || '<p class="record-prose">Да на монастыре пять келей ветхи,')
WHERE book_id = '0005';
