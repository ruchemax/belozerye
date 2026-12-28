UPDATE book_documents
SET html = replace(
  replace(
    html,
    '<strong class="person-name" data-astro-cid-zcak6nys>Дмитрием Григорьевым сном <span class="surname" data-astro-cid-zcak6nys>Пашкеева</span></strong>',
    '<strong class="person-name" style="font-weight: 600;" data-astro-cid-zcak6nys>Дмитрием Григорьевым сном <span class="surname" data-astro-cid-zcak6nys>Пашкеева</span></strong>'
  ),
  '<strong class="person-name" data-astro-cid-zcak6nys>Оринкою</strong>',
  '<strong class="person-name" style="font-weight: 600;" data-astro-cid-zcak6nys>Оринкою</strong>'
)
WHERE book_id = '0005';
