-- EWA Safety Club · helpers, triggers, workflows

-- ---------- role helpers (private schema is not exposed by the API) ----------
create or replace function private.my_role()
returns public.club_role language sql stable security definer set search_path = '' as $$
  select p.role from public.profiles p where p.id = (select auth.uid()) and p.active
$$;
create or replace function private.is_member()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.active and p.role <> 'viewer')
$$;
create or replace function private.is_signed_in()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.active)
$$;
create or replace function private.is_leader()   -- super admin, president, vice president
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce(private.my_role() in ('super_admin','president','vice_president'), false)
$$;
create or replace function private.is_manager()  -- leaders + committee leaders
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce(private.my_role() in ('super_admin','president','vice_president','committee_leader'), false)
$$;
create or replace function private.can_approve() -- final approval and publishing
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce(private.my_role() in ('super_admin','president'), false)
$$;
create or replace function private.my_committee()
returns bigint language sql stable security definer set search_path = '' as $$
  select p.committee_id from public.profiles p where p.id = (select auth.uid())
$$;
create or replace function private.on_idea(p_idea bigint)  -- caller is listed on the idea (bypasses RLS to avoid policy recursion)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.idea_contributors c where c.idea_id = p_idea and c.profile_id = (select auth.uid()))
      or exists (select 1 from public.ideas i where i.id = p_idea and i.owner_id = (select auth.uid()))
$$;
revoke all on all functions in schema private from public, anon;
grant usage on schema private to authenticated;
grant execute on all functions in schema private to authenticated;

-- ---------- audit ----------
create or replace function private.audit()
returns trigger language plpgsql security definer set search_path = '' as $$
declare rid text;
begin
  rid := coalesce(to_jsonb(new)->>'id', to_jsonb(old)->>'id');
  insert into public.audit_log (actor_id, action, table_name, row_id, details)
  values ((select auth.uid()), lower(tg_op), tg_table_name, rid,
          case when tg_op = 'UPDATE' then jsonb_build_object('before', to_jsonb(old), 'after', to_jsonb(new))
               when tg_op = 'DELETE' then to_jsonb(old) else to_jsonb(new) end);
  return coalesce(new, old);
end $$;

create or replace function private.touch()
returns trigger language plpgsql set search_path = '' as $$
begin new.updated_at := now(); return new; end $$;

-- ---------- new users get a member profile (accounts are created by invitation only) ----------
create or replace function private.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, full_name_ar, full_name_en)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name_ar', new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
          new.raw_user_meta_data->>'full_name_en')
  on conflict (id) do nothing;
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function private.handle_new_user();

-- ---------- profiles: nobody promotes themselves ----------
create or replace function private.guard_profile()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if (select auth.uid()) is null then return new; end if;  -- SQL editor / service role
  if new.role is distinct from old.role and coalesce(private.my_role() <> 'super_admin', true) then
    raise exception 'Only a Super Admin can change roles';
  end if;
  if (new.volunteer_hours is distinct from old.volunteer_hours or new.active is distinct from old.active or new.committee_id is distinct from old.committee_id)
     and not private.is_manager() then
    raise exception 'Only club leadership can change hours, committee or status';
  end if;
  return new;
end $$;
create trigger profiles_guard before update on public.profiles for each row execute function private.guard_profile();

-- ---------- IdeaVault ----------
create or replace function private.idea_before_insert()
returns trigger language plpgsql security definer set search_path = '' as $$
declare nm text;
begin
  new.owner_id := coalesce((select auth.uid()), new.owner_id);
  select coalesce(nullif(p.full_name_ar, ''), p.full_name_en) into nm from public.profiles p where p.id = new.owner_id;
  if nm is null then raise exception 'Owner profile not found'; end if;
  new.owner_name := nm;
  new.ref_no := 'EWA-SC-' || to_char(now() at time zone 'Asia/Riyadh', 'YYYY') || '-' || lpad(nextval('public.idea_ref_seq')::text, 4, '0');
  new.submitted_at := now();
  new.current_version := 1;
  new.status := 'submitted';
  new.original := jsonb_build_object('ref_no', new.ref_no, 'owner_name', nm, 'title', new.title, 'problem', new.problem,
                                     'description', new.description, 'attachments', new.attachments, 'submitted_at', new.submitted_at);
  return new;
end $$;
create trigger ideas_before_insert before insert on public.ideas for each row execute function private.idea_before_insert();

create or replace function private.idea_after_insert()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.idea_versions (idea_id, version, snapshot, edited_by) values (new.id, 1, new.original, new.owner_id);
  insert into public.idea_contributors (idea_id, profile_id, role, added_by) values (new.id, new.owner_id, 'owner', new.owner_id);
  return new;
end $$;
create trigger ideas_after_insert after insert on public.ideas for each row execute function private.idea_after_insert();

create or replace function private.idea_before_update()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.ref_no <> old.ref_no or new.original <> old.original or new.submitted_at <> old.submitted_at or new.verify_token <> old.verify_token then
    raise exception 'The reference number, original submission and submission time cannot be changed';
  end if;
  if (new.owner_id <> old.owner_id or new.owner_name <> old.owner_name) and coalesce(current_setting('sc.owner_change', true), '') <> 'on' then
    raise exception 'The idea owner can only change through the documented owner-change procedure';
  end if;
  if new.status is distinct from old.status and not private.is_manager() then
    raise exception 'Only club leadership can change the approval status';
  end if;
  if (new.title, new.problem, new.description, new.attachments) is distinct from (old.title, old.problem, old.description, old.attachments) then
    new.current_version := old.current_version + 1;
    insert into public.idea_versions (idea_id, version, snapshot, edited_by)
    values (new.id, new.current_version,
            jsonb_build_object('title', new.title, 'problem', new.problem, 'description', new.description, 'attachments', new.attachments),
            (select auth.uid()));
  end if;
  new.updated_at := now();
  return new;
end $$;
create trigger ideas_before_update before update on public.ideas for each row execute function private.idea_before_update();

-- Documented owner change: President / Super Admin only, reason required, fully logged.
create or replace function public.change_idea_owner(p_idea bigint, p_new_owner uuid, p_reason text)
returns void language plpgsql security definer set search_path = '' as $$
declare old_owner uuid; nm text;
begin
  if not private.can_approve() then raise exception 'Not allowed'; end if;
  if length(coalesce(p_reason, '')) < 10 then raise exception 'A clear reason is required'; end if;
  select owner_id into old_owner from public.ideas where id = p_idea for update;
  if old_owner is null then raise exception 'Idea not found'; end if;
  select coalesce(nullif(full_name_ar, ''), full_name_en) into nm from public.profiles where id = p_new_owner;
  if nm is null then raise exception 'New owner not found'; end if;
  perform set_config('sc.owner_change', 'on', true);
  update public.ideas set owner_id = p_new_owner, owner_name = nm where id = p_idea;
  perform set_config('sc.owner_change', '', true);
  insert into public.idea_owner_changes (idea_id, old_owner_id, new_owner_id, reason, approved_by)
  values (p_idea, old_owner, p_new_owner, p_reason, (select auth.uid()));
  insert into public.idea_contributors (idea_id, profile_id, role, added_by) values (p_idea, p_new_owner, 'owner', (select auth.uid())) on conflict do nothing;
end $$;
revoke all on function public.change_idea_owner(bigint, uuid, text) from public, anon;
grant execute on function public.change_idea_owner(bigint, uuid, text) to authenticated;

-- Certificate QR check. Anyone with the QR sees only: reference, title, owner, date, status.
create or replace function public.verify_idea(p_token uuid)
returns table (ref_no text, title text, owner_name text, submitted_at timestamptz, status public.idea_status, version integer)
language sql stable security definer set search_path = '' as $$
  select i.ref_no, i.title, i.owner_name, i.submitted_at, i.status, i.current_version from public.ideas i where i.verify_token = p_token
$$;
revoke all on function public.verify_idea(uuid) from public;
grant execute on function public.verify_idea(uuid) to anon, authenticated;

-- ---------- achievements: approval → automatic publishing ----------
create or replace function private.achievement_guard()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if (select auth.uid()) is null then return new; end if;
  if tg_op = 'INSERT' then
    if new.status not in ('draft','submitted') then raise exception 'New achievements start as draft or submitted'; end if;
    return new;
  end if;
  if new.status is distinct from old.status then
    if new.status in ('approved','published','rejected') and not private.can_approve() then
      raise exception 'Only the Club President or Super Admin can approve or publish';
    end if;
    if new.status = 'approved' then new.approved_by := (select auth.uid()); new.approved_at := now(); end if;
  end if;
  -- approved + everyone named has consented → goes live on the public site
  if new.status = 'approved' and new.consent_confirmed then new.status := 'published'; end if;
  if new.status = 'published' and not new.consent_confirmed then raise exception 'Consent of every named person is required before publishing'; end if;
  if new.status = 'published' and old.status is distinct from 'published' then new.published_at := now(); end if;
  -- editing a published item sends it back for review unless an approver edits it
  if old.status = 'published' and new.status = 'published' and not private.can_approve() then new.status := 'submitted'; new.published_at := null; end if;
  new.updated_at := now();
  return new;
end $$;
create trigger achievements_guard before insert or update on public.achievements for each row execute function private.achievement_guard();

-- ---------- meetings: turn a decision into a task ----------
create or replace function public.decision_to_task(p_decision bigint)
returns bigint language plpgsql security invoker set search_path = '' as $$
declare d record; tid bigint;
begin
  select md.*, m.title as meeting_title into d from public.meeting_decisions md join public.meetings m on m.id = md.meeting_id where md.id = p_decision;
  if d.id is null then raise exception 'Decision not found'; end if;
  insert into public.tasks (title, description, assignee_id, due_on, decision_id)
  values (left(d.body, 120), 'من قرار اجتماع: ' || d.meeting_title || E'\n' || d.body, d.owner_id, d.due_on, d.id)
  returning id into tid;
  return tid;
end $$;
revoke all on function public.decision_to_task(bigint) from public, anon;
grant execute on function public.decision_to_task(bigint) to authenticated;

-- ---------- triggers ----------
create trigger tasks_touch before update on public.tasks for each row execute function private.touch();
create trigger initiatives_touch before update on public.initiatives for each row execute function private.touch();

do $$ declare t text; begin
  foreach t in array array['profiles','committees','tasks','meetings','meeting_decisions','initiatives','ideas','idea_contributors','idea_owner_changes','achievements','documents','events','announcements','kb_chunks'] loop
    execute format('create trigger %I after insert or update or delete on public.%I for each row execute function private.audit()', t || '_audit', t);
  end loop;
end $$;

-- ---------- public, read-only surfaces for the Experience site ----------
-- These views run with the owner's rights on purpose: they expose only safe columns of approved rows.
create view public.public_achievements as
  select slug, achieved_on, icon, color, title_ar, title_en, category_ar, category_en, summary_ar, summary_en,
         problem_ar, problem_en, idea_ar, idea_en, execution_ar, execution_en, results_ar, results_en,
         owners_display, team, links, published_at
  from public.achievements where status = 'published' and consent_confirmed;

create view public.public_events as
  select id, title_ar, title_en, starts_at, location from public.events where is_public and approved_by is not null and starts_at >= now() - interval '1 day';

create view public.public_metrics as
  select (select count(*) from public.profiles where active and role <> 'viewer') as members,
         (select count(*) from public.achievements where status = 'published') as published_achievements,
         (select count(*) from public.initiatives where stage in ('documented','published')) as completed_initiatives,
         (select coalesce(sum(volunteer_hours), 0) from public.profiles where active) as volunteer_hours,
         (select coalesce(sum(beneficiaries), 0) from public.initiatives where stage in ('documented','published')) as beneficiaries;

revoke all on public.public_achievements, public.public_events, public.public_metrics from public;
grant select on public.public_achievements, public.public_events, public.public_metrics to anon, authenticated;
