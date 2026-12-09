-- EWA Safety Club · Row Level Security
-- Default: nothing is readable without a policy. The anon role reaches only the three public views
-- and verify_idea(). Personal data, minutes and internal files never leave the authenticated side.

do $$ declare t text; begin
  foreach t in array array['committees','profiles','announcements','initiatives','tasks','task_comments','meetings','meeting_attendance','meeting_decisions','ideas','idea_contributors','idea_versions','idea_owner_changes','achievements','documents','events','kb_chunks','audit_log'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon', t);
  end loop;
end $$;

-- people
create policy "members read committees" on public.committees for select to authenticated using ((select private.is_signed_in()));
create policy "leaders manage committees" on public.committees for all to authenticated using ((select private.is_leader())) with check ((select private.is_leader()));

create policy "members read profiles" on public.profiles for select to authenticated using ((select private.is_signed_in()));
create policy "self or leaders update profile" on public.profiles for update to authenticated
  using (id = (select auth.uid()) or (select private.is_manager())) with check (id = (select auth.uid()) or (select private.is_manager()));

-- announcements
create policy "members read announcements" on public.announcements for select to authenticated using ((select private.is_signed_in()));
create policy "managers write announcements" on public.announcements for all to authenticated using ((select private.is_manager())) with check ((select private.is_manager()));

-- initiatives
create policy "members read initiatives" on public.initiatives for select to authenticated using ((select private.is_signed_in()));
create policy "members propose initiatives" on public.initiatives for insert to authenticated with check ((select private.is_member()) and stage = 'idea');
create policy "owner or managers update initiatives" on public.initiatives for update to authenticated
  using (owner_id = (select auth.uid()) or (select private.is_manager())) with check (owner_id = (select auth.uid()) or (select private.is_manager()));
create policy "leaders delete initiatives" on public.initiatives for delete to authenticated using ((select private.is_leader()));

-- tasks
create policy "members read tasks" on public.tasks for select to authenticated using ((select private.is_signed_in()));
create policy "members create tasks" on public.tasks for insert to authenticated
  with check ((select private.is_manager()) or ((select private.is_member()) and (assignee_id is null or assignee_id = (select auth.uid()))));
create policy "assignee, creator or managers update tasks" on public.tasks for update to authenticated
  using (assignee_id = (select auth.uid()) or created_by = (select auth.uid()) or (select private.is_manager()))
  with check (assignee_id = (select auth.uid()) or created_by = (select auth.uid()) or (select private.is_manager()));
create policy "creator or managers delete tasks" on public.tasks for delete to authenticated using (created_by = (select auth.uid()) or (select private.is_manager()));

create policy "members read comments" on public.task_comments for select to authenticated using ((select private.is_signed_in()));
create policy "members comment" on public.task_comments for insert to authenticated with check ((select private.is_member()) and author_id = (select auth.uid()));
create policy "authors delete comments" on public.task_comments for delete to authenticated using (author_id = (select auth.uid()) or (select private.is_manager()));

-- meetings: members see member meetings, leaders see leader-only meetings too
create policy "read meetings by visibility" on public.meetings for select to authenticated
  using ((visibility = 'members' and (select private.is_signed_in())) or (select private.is_manager()));
create policy "managers write meetings" on public.meetings for all to authenticated using ((select private.is_manager())) with check ((select private.is_manager()));
create policy "read attendance" on public.meeting_attendance for select to authenticated
  using (exists (select 1 from public.meetings m where m.id = meeting_id));
create policy "managers write attendance" on public.meeting_attendance for all to authenticated using ((select private.is_manager())) with check ((select private.is_manager()));
create policy "read decisions" on public.meeting_decisions for select to authenticated
  using (exists (select 1 from public.meetings m where m.id = meeting_id));
create policy "managers write decisions" on public.meeting_decisions for all to authenticated using ((select private.is_manager())) with check ((select private.is_manager()));

-- IdeaVault: owners see their ideas; contributors see ideas they're on; managers see all
create policy "read ideas" on public.ideas for select to authenticated
  using (owner_id = (select auth.uid()) or (select private.is_manager()) or private.on_idea(id));
create policy "members submit ideas" on public.ideas for insert to authenticated with check ((select private.is_member()));
create policy "owner or managers edit ideas" on public.ideas for update to authenticated
  using (owner_id = (select auth.uid()) or (select private.is_manager())) with check (true);
-- no delete policy: ideas are archived, never deleted

create policy "read contributors" on public.idea_contributors for select to authenticated
  using ((select private.is_manager()) or private.on_idea(idea_id));
create policy "owner or managers add contributors" on public.idea_contributors for insert to authenticated
  with check (role <> 'owner' and ((select private.is_manager()) or exists (select 1 from public.ideas i where i.id = idea_id and i.owner_id = (select auth.uid()))));
create policy "managers remove contributors" on public.idea_contributors for delete to authenticated using (role <> 'owner' and (select private.is_manager()));

create policy "read versions" on public.idea_versions for select to authenticated using ((select private.is_manager()) or private.on_idea(idea_id));
create policy "read owner changes" on public.idea_owner_changes for select to authenticated using ((select private.is_manager()) or private.on_idea(idea_id));

-- achievements
create policy "members read achievements" on public.achievements for select to authenticated using ((select private.is_signed_in()));
create policy "members submit achievements" on public.achievements for insert to authenticated with check ((select private.is_member()) and submitted_by = (select auth.uid()));
create policy "submitter or managers edit achievements" on public.achievements for update to authenticated
  using (submitted_by = (select auth.uid()) or (select private.is_manager())) with check (true);
create policy "approvers delete achievements" on public.achievements for delete to authenticated using ((select private.can_approve()));

-- library
create policy "read documents by visibility" on public.documents for select to authenticated
  using (visibility in ('public','members') and (select private.is_signed_in()) or (select private.is_manager()));
create policy "members add documents" on public.documents for insert to authenticated with check ((select private.is_member()) and (visibility <> 'leaders' or (select private.is_manager())));
create policy "uploader or managers edit documents" on public.documents for update to authenticated
  using (uploaded_by = (select auth.uid()) or (select private.is_manager())) with check (uploaded_by = (select auth.uid()) or (select private.is_manager()));
create policy "managers delete documents" on public.documents for delete to authenticated using ((select private.is_manager()));

-- events
create policy "members read events" on public.events for select to authenticated using ((select private.is_signed_in()));
create policy "members propose events" on public.events for insert to authenticated with check ((select private.is_member()) and approved_by is null);
create policy "managers edit events" on public.events for update to authenticated using ((select private.is_manager())) with check ((select private.is_manager()));
create policy "managers delete events" on public.events for delete to authenticated using ((select private.is_manager()));

-- knowledge base (assistant): read by visibility; only approved chunks are used
create policy "read kb by visibility" on public.kb_chunks for select to authenticated
  using (approved and (visibility = 'public' or (visibility = 'members' and (select private.is_signed_in())) or (select private.is_manager())));
create policy "leaders manage kb" on public.kb_chunks for all to authenticated using ((select private.is_leader())) with check ((select private.is_leader()));

-- audit log: leadership only, read-only for everyone
create policy "leaders read audit" on public.audit_log for select to authenticated using ((select private.is_leader()));

-- table privileges for the authenticated role (RLS still decides rows)
grant select, insert, update, delete on all tables in schema public to authenticated;
revoke insert, update, delete on public.audit_log, public.idea_versions, public.idea_owner_changes from authenticated;
grant usage, select on all sequences in schema public to authenticated;
