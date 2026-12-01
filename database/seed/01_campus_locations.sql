-- Campus Link Delivery: TEST campus locations for local development and demos.
--
-- The coordinates are PLACEHOLDERS near the Red Deer Polytechnic main campus

begin;

insert into campus_locations (code, name, latitude, longitude, floor_count) values
    ('TEST-MAIN', 'Main Building',     52.246500, -113.798000, 3),
    ('TEST-LIB',  'Library',           52.247200, -113.796800, 2),
    ('TEST-GYM',  'Gymnasium',         52.245600, -113.800100, 2),
    ('TEST-RES',  'Student Residence', 52.248300, -113.801500, 4)
on conflict (code) do nothing;

commit;