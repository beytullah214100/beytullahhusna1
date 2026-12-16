-- Supabase SQL Editor bölümünde bir kez çalıştır.
insert into storage.buckets (id, name, public)
values ('ortak-galeri', 'ortak-galeri', false)
on conflict (id) do nothing;

create table if not exists public.photos (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  storage_path text not null unique,
  file_name text not null,
  created_at timestamptz not null default now()
);

alter table public.photos enable row level security;

create policy "Giriş yapanlar fotoğrafları görebilir"
on public.photos for select to authenticated using (true);

create policy "Giriş yapanlar kendi fotoğraflarını ekleyebilir"
on public.photos for insert to authenticated with check (auth.uid() = user_id);

create policy "Kullanıcı kendi fotoğraf kaydını silebilir"
on public.photos for delete to authenticated using (auth.uid() = user_id);

create policy "Giriş yapanlar galeriyi okuyabilir"
on storage.objects for select to authenticated
using (bucket_id = 'ortak-galeri');

create policy "Kullanıcı kendi klasörüne fotoğraf yükleyebilir"
on storage.objects for insert to authenticated
with check (bucket_id = 'ortak-galeri' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "Kullanıcı kendi fotoğrafını silebilir"
on storage.objects for delete to authenticated
using (bucket_id = 'ortak-galeri' and (storage.foldername(name))[1] = auth.uid()::text);
