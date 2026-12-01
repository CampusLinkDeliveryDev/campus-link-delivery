# Test data

Fake campus locations, vendors and menu items, so the browse and order pages
have something to show before the real data is collected.

| File | Adds |
|---|---|
| `01_campus_locations.sql` | 4 locations with **placeholder** coordinates (codes start with `TEST-`) |
| `02_vendors_menu.sql` | 3 vendors and 12 menu items (one unavailable, to test hiding) |
| `99_remove_test_data.sql` | Removes all of the above, plus any orders that use it |

## How to run

1. Open the Supabase dashboard, then **SQL Editor > New query**.
2. Paste and run `01_campus_locations.sql`, then `02_vendors_menu.sql`, in that order.
3. Check it worked:

```sql
select v.name, l.name as location, count(m.id) as items
from vendors v
join campus_locations l on l.id = v.location_id
left join menu_items m on m.vendor_id = v.id
group by v.name, l.name;
```

You should see Campus Coffee, Noodle Bar and Corner Store with 4 items each.

Each file is safe to run again: rows that already exist are skipped.

## Before the demo

Replace the placeholder coordinates with measured ones, or run
`99_remove_test_data.sql` and add the real locations and vendors.