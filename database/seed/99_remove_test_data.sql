-- Campus Link Delivery: removes everything the seed files added,
-- including any test orders placed with the test vendors or locations.

begin;

-- Orders first: they block deleting vendors and locations (order_items go with them)
delete from orders
where vendor_id in (select id from vendors where name in ('Campus Coffee', 'Noodle Bar', 'Corner Store'))
   or location_id in (select id from campus_locations where code like 'TEST-%');

-- Menu items are deleted with their vendor (on delete cascade)
delete from vendors where name in ('Campus Coffee', 'Noodle Bar', 'Corner Store');

-- Walk times are deleted with their locations (on delete cascade)
delete from campus_locations where code like 'TEST-%';

commit;