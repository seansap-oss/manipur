-- Existing Online Keithel database only. Fresh installs use manipur.sql instead.
alter table public.listings
 add column map_lat numeric(9,6),add column map_lng numeric(9,6),
 add column location_mode text not null default 'area' check(location_mode in ('area','exact')),
 add constraint public_coordinates check (
 (map_lat is null and map_lng is null) or
 (map_lat is not null and map_lng is not null and map_lat between -90 and 90 and map_lng between -180 and 180
 and (location_mode='exact' or (map_lat=round(map_lat,2) and map_lng=round(map_lng,2)))));
create index listing_position on public.listings(map_lat,map_lng) where status='published';
notify pgrst, 'reload schema';
