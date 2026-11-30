alter table public.rental_properties
  add column show_default_gallery boolean not null default true;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('admin-case-photos', 'admin-case-photos', false, 5242880, array['image/jpeg', 'image/png', 'image/webp']);

create policy "admins read case photos" on storage.objects
  for select to authenticated
  using (bucket_id = 'admin-case-photos' and
    (select exists (select 1 from public.rental_admins where user_id = (select auth.uid()))));

create policy "admins add case photos" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'admin-case-photos' and
    (select exists (select 1 from public.rental_admins where user_id = (select auth.uid()))));

create policy "admins remove case photos" on storage.objects
  for delete to authenticated
  using (bucket_id = 'admin-case-photos' and
    (select exists (select 1 from public.rental_admins where user_id = (select auth.uid()))));
