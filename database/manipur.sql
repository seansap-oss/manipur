-- Fresh Manipur project only, after the marketplace schema and free launch migration.
begin;
alter table public.sellers add column if not exists whatsapp_enabled boolean not null default false;
alter table public.sellers alter column whatsapp drop not null;
create function private.hide_disabled_phone() returns trigger language plpgsql set search_path='' as $$
begin
 if not new.whatsapp_enabled then new.whatsapp=null; end if;
 return new;
end $$;
create trigger hide_phone before insert or update on public.sellers for each row execute function private.hide_disabled_phone();
create table if not exists public.member_profiles (
 user_id uuid primary key references auth.users(id) on delete cascade,
 username text not null check (char_length(username) between 1 and 64)
);
alter table public.member_profiles enable row level security;
revoke all on public.member_profiles from public,anon,authenticated;
grant select on public.member_profiles to authenticated;
create policy participant_names on public.member_profiles for select to authenticated using (
 user_id=auth.uid() or exists (
 select 1 from public.direct_conversations c join public.listings l on l.id=c.listing_id join public.sellers s on s.id=l.seller_id
 where (c.buyer_id=auth.uid() and s.user_id=member_profiles.user_id)
 or (s.user_id=auth.uid() and c.buyer_id=member_profiles.user_id)
 ));
create or replace function private.new_member() returns trigger language plpgsql security definer set search_path='' as $$
begin
 insert into public.member_profiles(user_id,username) values(new.id,left(coalesce(nullif(trim(new.raw_user_meta_data->>'username'),''),'Member'),64)) on conflict do nothing;
 return new;
end $$;
revoke all on function private.new_member() from public,anon,authenticated;
create trigger create_member after insert on auth.users for each row execute function private.new_member();
alter table public.listings
 add column map_lat numeric(9,6),add column map_lng numeric(9,6),
 add column location_mode text not null default 'area' check(location_mode in ('area','exact')),
 add constraint public_coordinates check (
 (map_lat is null and map_lng is null) or
 (map_lat is not null and map_lng is not null and map_lat between -90 and 90 and map_lng between -180 and 180
 and (location_mode='exact' or (map_lat=round(map_lat,2) and map_lng=round(map_lng,2)))));
create index listing_position on public.listings(map_lat,map_lng) where status='published';
commit;
