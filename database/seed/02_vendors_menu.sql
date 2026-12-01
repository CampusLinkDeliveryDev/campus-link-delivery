-- Campus Link Delivery: TEST vendors and menu items for local development and demos.

begin;

-- Vendors, linked to their location by code
insert into vendors (name, description, location_id, opens_at, closes_at, avg_prep_minutes)
select v.name, v.description, l.id, v.opens_at::time, v.closes_at::time, v.prep_minutes
from (values
    ('Campus Coffee', 'Espresso drinks, pastries and breakfast', 'TEST-MAIN', '07:30', '16:00', 5),
    ('Noodle Bar',    'Ramen and rice bowls',                    'TEST-LIB',  '11:00', '19:00', 12),
    ('Corner Store',  'Snacks, drinks and everyday essentials',  'TEST-RES',  '08:00', '22:00', 3)
) as v(name, description, location_code, opens_at, closes_at, prep_minutes)
join campus_locations l on l.code = v.location_code
on conflict (name) do nothing;

-- Menu items, linked to their vendor and category by name
insert into menu_items (vendor_id, category_id, name, description, price, is_available)
select ve.id, c.id, m.name, m.description, m.price, m.is_available
from (values
    ('Campus Coffee', 'Beverage', 'Latte',              'Double shot with steamed milk',  4.50,  true),
    ('Campus Coffee', 'Beverage', 'Drip Coffee',        'Medium, freshly brewed',         2.25,  true),
    ('Campus Coffee', 'Snacks',   'Blueberry Muffin',   null,                             3.25,  true),
    ('Campus Coffee', 'Food',     'Breakfast Sandwich', 'Egg, cheddar and bacon',         6.75,  true),
    ('Noodle Bar',    'Food',     'Chicken Ramen',      'Rich broth, egg and green onion', 12.50, true),
    ('Noodle Bar',    'Food',     'Veggie Rice Bowl',   'Tofu, vegetables and rice',      11.00, true),
    ('Noodle Bar',    'Beverage', 'Iced Tea',           null,                             2.75,  true),
    ('Noodle Bar',    'Food',     'Seasonal Soup',      'Not available: tests hiding',    7.00,  false),
    ('Corner Store',  'Snacks',   'Potato Chips',       null,                             2.00,  true),
    ('Corner Store',  'Snacks',   'Granola Bar',        null,                             1.75,  true),
    ('Corner Store',  'Beverage', 'Bottled Water',      null,                             1.50,  true),
    ('Corner Store',  'Retail',   'Phone Charger',      'USB-C, 1 m cable',               15.00, true)
) as m(vendor_name, category_name, name, description, price, is_available)
join vendors ve on ve.name = m.vendor_name
join categories c on c.name = m.category_name
on conflict (vendor_id, name) do nothing;

commit;