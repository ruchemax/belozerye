UPDATE supplementary_sources
SET short_title = replace(short_title, 'о починке Середник (', 'о починке Середникове ('),
    full_title = replace(full_title, 'о земле починка Середник на', 'о земле починка Середникове на')
WHERE id = '0007';
