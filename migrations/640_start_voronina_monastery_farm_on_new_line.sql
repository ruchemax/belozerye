UPDATE book_documents
SET html = REPLACE(html,
  'Пафнути[й]</strong>. Да за монастырем <a id="0005-0418"',
  'Пафнути[й]</strong>.</p>' || char(10) || '<p class="record-prose">Да за монастырем <a id="0005-0418"')
WHERE book_id = '0005';
