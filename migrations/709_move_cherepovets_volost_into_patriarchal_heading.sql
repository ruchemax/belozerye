UPDATE book_documents
SET html = replace(
  replace(
    replace(
      replace(
        html,
        'Московского и всеа Русии.</h1>',
        'Московского и всеа Русии. В Череповской волости</h1>'
      ),
      'Московского и всеа Русии</a>',
      'Московского и всеа Русии. В Череповской волости</a>'
    ),
    '>В Череповской волости монастырь обшей</a>',
    '>Монастырь обшей</a>'
  ),
  '>В Череповской волости <span id="0005-0340-title" class="place-title" data-astro-cid-zcak6nys>монастырь обшей</span>',
  '><span id="0005-0340-title" class="place-title" data-astro-cid-zcak6nys>Монастырь обшей</span>'
)
WHERE book_id = '0005';

UPDATE mentions
SET source_name = 'Монастырь обшей'
WHERE id = '0005-0340-0001' AND source_name = 'В Череповской волости монастырь обшей';
