-- Profile photos. Learners upload a small square picture to the public 'avatars' bucket,
-- into a folder named after their user id, and the profile keeps its public URL.
-- The site resizes the photo to 256x256 WebP before upload, which also drops EXIF data
-- such as GPS location.

alter table public.profiles add column avatar_url text;

-- Only a photo from this project's avatars bucket, in the learner's own folder, so a
-- profile can't point the leaderboard at an outside image (tracking pixels, abuse).
alter table public.profiles add constraint profiles_avatar_url_own_bucket check (
  avatar_url is null
  or avatar_url ~ ('^https?://[^/?#]+/storage/v1/object/public/avatars/' || id::text || '/[A-Za-z0-9_-]+\.webp$')
);

grant update (avatar_url) on public.profiles to authenticated;

-- Bucket: public read, 512 KB cap, images only.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatars', 'avatars', true, 524288, array['image/webp', 'image/png', 'image/jpeg'])
on conflict (id) do update set public = excluded.public,
  file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

-- Signed-in learners manage files in their own folder only: avatars/<user id>/<file>.
create policy "avatars: read own folder" on storage.objects for select to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "avatars: upload to own folder" on storage.objects for insert to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "avatars: delete own files" on storage.objects for delete to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

-- The leaderboard shows photos too. The return type changes, so drop and re-create.
drop function public.get_leaderboard(text, int);
create function public.get_leaderboard(p_track text default null, p_limit int default 50)
returns table (rank bigint, display_name text, avatar text, track_id text, xp int, is_me boolean, avatar_url text)
language sql stable security definer set search_path = '' as $$
  select rank() over (order by sum(e.amount) desc),
         coalesce(p.display_name, 'Learner'),
         p.avatar,
         p.track_id,
         sum(e.amount)::int,
         coalesce(p.id = auth.uid(), false),
         p.avatar_url
  from public.xp_events e
  join public.profiles p on p.id = e.user_id
  where e.created_at >= date_trunc('week', now())
    and (p_track is null or p.track_id = p_track)
  group by p.id
  order by 1
  limit least(greatest(p_limit, 1), 100);
$$;
revoke execute on function public.get_leaderboard(text, int) from public;
grant execute on function public.get_leaderboard(text, int) to anon, authenticated;
