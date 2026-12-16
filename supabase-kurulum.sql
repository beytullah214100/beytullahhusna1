-- Supabase SQL Editor'de çalıştır.
insert into storage.buckets (id,name,public)
values ('ortak-galeri','ortak-galeri',false)
on conflict (id) do nothing;

create table if not exists public.photos (
 id bigint generated always as identity primary key,
 user_id uuid not null references auth.users(id) on delete cascade,
 storage_path text not null unique,
 file_name text not null,
 created_at timestamptz not null default now()
);
alter table public.photos enable row level security;

create policy "Authenticated users can view shared photos"
on public.photos for select to authenticated using (true);
create policy "Authenticated users can add own photo records"
on public.photos for insert to authenticated with check (auth.uid()=user_id);
create policy "Authenticated users can delete own photo records"
on public.photos for delete to authenticated using (auth.uid()=user_id);

create policy "Authenticated users can view shared gallery files"
on storage.objects for select to authenticated using (bucket_id='ortak-galeri');
create policy "Users upload into own folder"
on storage.objects for insert to authenticated
with check (bucket_id='ortak-galeri' and (storage.foldername(name))[1]=auth.uid()::text);
create policy "Users delete own files"
on storage.objects for delete to authenticated
using (bucket_id='ortak-galeri' and (storage.foldername(name))[1]=auth.uid()::text);
