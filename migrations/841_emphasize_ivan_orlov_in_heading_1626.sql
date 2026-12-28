UPDATE book_documents
SET html = replace(
  html,
  '<strong class="person-name" data-astro-cid-zcak6nys>Иваном Кузминым сыном <span class="surname" data-astro-cid-zcak6nys>Орлова</span></strong>',
  '<strong class="person-name" style="font-weight: 600;" data-astro-cid-zcak6nys>Иваном Кузминым сыном <span class="surname" data-astro-cid-zcak6nys>Орлова</span></strong>'
)
WHERE book_id = '0005';
