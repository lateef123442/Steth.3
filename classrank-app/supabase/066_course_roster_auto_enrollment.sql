-- 066: make course visibility become real course enrollment.
-- Course groups are populated from course_members (054), but the old roster
-- logic only made matching students visible through is_course_member/course_roster.
-- This migration writes those eligible students into course_members so the
-- existing course_members -> group_members trigger adds them to the exact
-- study group linked to each course.

-- Sync all eligible students for one course. course_roster includes the
-- course's home department/year, explicit course shares, and existing
-- join-code members.
create or replace function public.sync_course_roster_members(p_course_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_course_id is null then
    return;
  end if;

  insert into public.course_members (course_id, profile_id)
  select p_course_id, roster.profile_id
  from public.course_roster(p_course_id) as roster(profile_id)
  join public.profiles p on p.id = roster.profile_id
  where p.role = 'student'
  on conflict (course_id, profile_id) do nothing;
end;
$$;

-- A student who registers later (or changes department/year) is enrolled
-- into every course whose home audience or sharing rules match their profile.
create or replace function public.sync_student_course_roster()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.role = 'student'
     and new.department_id is not null
     and new.year is not null then
    insert into public.course_members (course_id, profile_id)
    select c.id, new.id
    from public.courses c
    where (
      c.department_id = new.department_id
      and c.year = new.year
    )
    or exists (
      select 1
      from public.course_shares s
      where s.course_id = c.id
        and s.department_id = new.department_id
        and (s.year is null or s.year = new.year)
    )
    on conflict (course_id, profile_id) do nothing;
  end if;

  return new;
end;
$$;

-- When a teacher creates a course, enroll all currently registered students
-- in its home cohort and any already configured shared audiences.
create or replace function public.sync_course_roster_after_course_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  perform public.sync_course_roster_members(new.id);
  return new;
end;
$$;

-- When a teacher shares a course with another department/year, enroll the
-- newly eligible students. Existing course/group memberships are not duplicated.
create or replace function public.sync_course_roster_after_share_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'DELETE' then
    perform public.sync_course_roster_members(old.course_id);
    return old;
  end if;

  perform public.sync_course_roster_members(new.course_id);
  if tg_op = 'UPDATE' and old.course_id is distinct from new.course_id then
    perform public.sync_course_roster_members(old.course_id);
  end if;
  return new;
end;
$$;

drop trigger if exists trg_sync_student_course_roster_after_insert
  on public.profiles;
create trigger trg_sync_student_course_roster_after_insert
after insert on public.profiles
for each row execute function public.sync_student_course_roster();

drop trigger if exists trg_sync_student_course_roster_after_academic_update
  on public.profiles;
create trigger trg_sync_student_course_roster_after_academic_update
after update of role, department_id, year on public.profiles
for each row
when (
  old.role is distinct from new.role
  or old.department_id is distinct from new.department_id
  or old.year is distinct from new.year
)
execute function public.sync_student_course_roster();

drop trigger if exists trg_sync_course_roster_after_course_insert
  on public.courses;
create trigger trg_sync_course_roster_after_course_insert
after insert on public.courses
for each row execute function public.sync_course_roster_after_course_change();

drop trigger if exists trg_sync_course_roster_after_course_audience_update
  on public.courses;
create trigger trg_sync_course_roster_after_course_audience_update
after update of department_id, year on public.courses
for each row execute function public.sync_course_roster_after_course_change();

drop trigger if exists trg_sync_course_roster_after_share_change
  on public.course_shares;
create trigger trg_sync_course_roster_after_share_change
after insert or update or delete on public.course_shares
for each row execute function public.sync_course_roster_after_share_change();

-- Backfill every existing course using the same authoritative roster function.
do $$
declare
  v_course_id uuid;
begin
  for v_course_id in select id from public.courses loop
    perform public.sync_course_roster_members(v_course_id);
  end loop;
end;
$$;

-- Repair any linked course groups that were not populated by the older
-- membership trigger. This is idempotent and never creates another group.
insert into public.group_members (group_id, profile_id)
select g.id, cm.profile_id
from public.study_groups g
join public.course_members cm on cm.course_id = g.course_id
join public.profiles p on p.id = cm.profile_id and p.role = 'student'
where g.course_id is not null
on conflict (group_id, profile_id) do nothing;

revoke all on function public.sync_course_roster_members(uuid) from public, anon, authenticated;
revoke all on function public.sync_student_course_roster() from public, anon, authenticated;
revoke all on function public.sync_course_roster_after_course_change() from public, anon, authenticated;
revoke all on function public.sync_course_roster_after_share_change() from public, anon, authenticated;

notify pgrst, 'reload schema';
