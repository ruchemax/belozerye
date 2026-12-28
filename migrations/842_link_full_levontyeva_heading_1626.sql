UPDATE book_documents
SET html = replace(
  replace(
    html,
    '<span class="text-[#9a3412]" data-astro-cid-zcak6nys>Да в Турховской кулиге </span><span id="0005-0282-title" class="place-title" data-astro-cid-zcak6nys>деревня Левонтьева</span>',
    '<span id="0005-0282-title" class="place-title" data-astro-cid-zcak6nys>Да в Турховской кулиге деревня Левонтьева</span>'
  ),
  'href="#0005-0282-heading" class="contents-link" data-astro-cid-zcak6nys>деревня Левонтьева</a>',
  'href="#0005-0282-heading" class="contents-link" data-astro-cid-zcak6nys>Да в Турховской кулиге деревня Левонтьева</a>'
)
WHERE book_id = '0005';
