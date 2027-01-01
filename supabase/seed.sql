-- Practice books. Prices and stock are samples. Run once, after the tables exist.
insert into public.products
  (name, name_ne, author, category, description, price_paisa, stock, image_path, can_rent, can_read_online, trending, created_at)
values
  ('Palpasa Café', 'पल्पसा क्याफे', 'Narayan Wagle', 'novel',
   'A novel about an artist and the years of conflict in Nepal.',
   39500, 8, '/covers/palpasa-cafe.svg', true, false, true, '2026-12-29'),
  ('Karnali Blues', 'कर्णाली ब्लुज', 'Buddhisagar', 'novel',
   'A novel about a son, his father and life in western Nepal.',
   69800, 2, '/covers/karnali-blues.svg', true, false, false, '2026-12-31'),
  -- Practice only. Check permission before selling online reading.
  ('Muna Madan', 'मुनामदन', 'Laxmi Prasad Devkota', 'poetry',
   'A much-loved poem about Madan, who leaves for Lhasa, and his wife Muna.',
   7500, 15, '/covers/muna-madan.svg', true, true, true, '2026-12-30');
