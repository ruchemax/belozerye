UPDATE place_name_states
SET observed_year = NULL,
    display_period = 'до 1626/27',
    assertion_kind = 'inferred'
WHERE id = '00397-0004' AND place_id = '00397';
