-- Replace the placeholder with the UUID of the sole personal study account.
-- Use a dedicated Supabase project with public signups disabled.
begin;

insert into storage.buckets (id, name, public, file_size_limit)
values ('ryan-os-personal', 'ryan-os-personal', false, 8388608)
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit;

drop policy if exists "Ryan personal asset account" on storage.objects;
create policy "Ryan personal asset account"
on storage.objects for select to authenticated
using (bucket_id = 'ryan-os-personal'
       and auth.uid() = '00000000-0000-0000-0000-000000000000'::uuid);

drop policy if exists "Ryan deny other account asset reads" on storage.objects;
create policy "Ryan deny other account asset reads"
on storage.objects as restrictive for select to authenticated
using (bucket_id <> 'ryan-os-personal'
       or auth.uid() = '00000000-0000-0000-0000-000000000000'::uuid);

drop policy if exists "Ryan deny all guest access" on storage.objects;
create policy "Ryan deny all guest access"
on storage.objects as restrictive for all to anon
using (bucket_id <> 'ryan-os-personal')
with check (bucket_id <> 'ryan-os-personal');

drop policy if exists "Ryan deny personal asset inserts" on storage.objects;
create policy "Ryan deny personal asset inserts"
on storage.objects as restrictive for insert to authenticated
with check (bucket_id <> 'ryan-os-personal');

drop policy if exists "Ryan deny personal asset updates" on storage.objects;
create policy "Ryan deny personal asset updates"
on storage.objects as restrictive for update to authenticated
using (bucket_id <> 'ryan-os-personal') with check (bucket_id <> 'ryan-os-personal');

drop policy if exists "Ryan deny personal asset deletion" on storage.objects;
create policy "Ryan deny personal asset deletion"
on storage.objects as restrictive for delete to authenticated
using (bucket_id <> 'ryan-os-personal');

commit;
