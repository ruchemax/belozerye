UPDATE book_documents
SET html = replace(
  html,
  '<strong class="person-name" data-astro-cid-zcak6nys>Романа Иванова сына <span class="surname" data-astro-cid-zcak6nys>Решетова</span></strong>',
  '<strong class="person-name" style="font-weight: 600;" data-astro-cid-zcak6nys>Романа Иванова сына <span class="surname" data-astro-cid-zcak6nys>Решетова</span></strong>'
)
WHERE book_id = '0005';
