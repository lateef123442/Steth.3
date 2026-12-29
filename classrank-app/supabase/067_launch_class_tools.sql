-- 067: launch class tools — True/False questions and course online classes.
-- Run after 066_course_roster_auto_enrollment.sql.
-- True/False questions use the existing four-slot array shape: ['True','False','',''].
-- Existing A-D questions and stored exam snapshots remain valid.

create or replace function staff_save_question(
  p_id uuid, p_course_id uuid, p_topic_id uuid, p_purpose text,
  p_question text, p_options text[], p_correct_index int, p_explanation text
) returns uuid language plpgsql security definer set search_path = public as $$
declare v_id uuid; v_topic text := ''; v_tf boolean;
begin
  if not is_course_staff(p_course_id) then raise exception 'Not authorized'; end if;
  if p_purpose not in ('practice','daily','assessment') then raise exception 'Unknown question type'; end if;
  if char_length(trim(coalesce(p_question,''))) not between 1 and 600 then raise exception 'Question text must contain 1 to 600 characters'; end if;
  if p_options is null or array_length(p_options,1) is distinct from 4 then raise exception 'Question options must contain four slots'; end if;
  if nullif(trim(coalesce(p_options[1],'')),'') is null or nullif(trim(coalesce(p_options[2],'')),'') is null then raise exception 'The first two answer choices are required'; end if;
  if (nullif(trim(coalesce(p_options[3],'')),'') is null) <> (nullif(trim(coalesce(p_options[4],'')),'') is null) then raise exception 'For A-D questions enter both C and D; for True/False leave both empty'; end if;
  v_tf := nullif(trim(coalesce(p_options[3],'')),'') is null;
  if v_tf and (p_correct_index is null or p_correct_index not between 0 and 1) then raise exception 'Choose True or False as the correct answer'; end if;
  if not v_tf and (p_correct_index is null or p_correct_index not between 0 and 3) then raise exception 'Choose a correct answer from A to D'; end if;
  if char_length(coalesce(p_explanation,'')) > 1000 then raise exception 'Explanation is too long (maximum 1000 characters)'; end if;
  if p_topic_id is not null then
    select title into v_topic from course_topics where id=p_topic_id and course_id=p_course_id;
    if v_topic is null then raise exception 'Topic not found'; end if;
  end if;
  if p_id is null then
    insert into course_questions(course_id,topic,topic_id,purpose,question,options,correct_index,explanation,created_by)
    values(p_course_id,v_topic,p_topic_id,p_purpose,trim(p_question),p_options,p_correct_index,coalesce(trim(p_explanation),''),auth.uid()) returning id into v_id;
  else
    update course_questions set topic=v_topic,topic_id=p_topic_id,purpose=p_purpose,question=trim(p_question),options=p_options,
      correct_index=p_correct_index,explanation=coalesce(trim(p_explanation),'')
    where id=p_id and course_id=p_course_id returning id into v_id;
    if v_id is null then raise exception 'Question not found'; end if;
  end if;
  return v_id;
end;
$$;

create or replace function staff_save_questions_bulk(p_course_id uuid,p_purpose text,p_questions jsonb)
returns integer language plpgsql security definer set search_path=public as $$
declare v_item jsonb; v_topic_id uuid; v_opts jsonb; v_correct integer; v_count integer; v_i integer:=0; v_tf boolean;
begin
  if auth.uid() is null then raise exception 'Not authenticated'; end if;
  if not is_course_staff(p_course_id) then raise exception 'Not authorized to add questions to this course'; end if;
  if p_purpose not in ('practice','daily','assessment') then raise exception 'Unknown question type'; end if;
  if p_questions is null or jsonb_typeof(p_questions)<>'array' then raise exception 'The question batch is invalid'; end if;
  v_count:=jsonb_array_length(p_questions);
  if v_count<1 then raise exception 'Add at least one question'; end if;
  if v_count>500 then raise exception 'Import up to 500 questions at a time'; end if;
  for v_item in select value from jsonb_array_elements(p_questions) loop
    v_i:=v_i+1; v_opts:=v_item->'options'; v_correct:=nullif(v_item->>'correct_index','')::integer;
    if char_length(trim(coalesce(v_item->>'question',''))) not between 1 and 600 then raise exception 'Question %: question text must contain 1 to 600 characters',v_i; end if;
    if coalesce(jsonb_typeof(v_opts),'')<>'array' or jsonb_array_length(v_opts)<>4 then raise exception 'Question %: options must contain four slots',v_i; end if;
    if nullif(trim(coalesce(v_opts->>0,'')),'') is null or nullif(trim(coalesce(v_opts->>1,'')),'') is null then raise exception 'Question %: the first two answer choices are required',v_i; end if;
    if (nullif(trim(coalesce(v_opts->>2,'')),'') is null) <> (nullif(trim(coalesce(v_opts->>3,'')),'') is null) then raise exception 'Question %: enter both C and D or leave both empty for True/False',v_i; end if;
    v_tf:=nullif(trim(coalesce(v_opts->>2,'')),'') is null;
    if v_tf and (v_correct is null or v_correct not between 0 and 1) then raise exception 'Question %: choose True or False',v_i; end if;
    if not v_tf and (v_correct is null or v_correct not between 0 and 3) then raise exception 'Question %: choose a correct answer from A to D',v_i; end if;
    if char_length(coalesce(v_item->>'explanation',''))>1000 then raise exception 'Question %: explanation is too long (maximum 1000 characters)',v_i; end if;
    if nullif(v_item->>'topic_id','') is not null then
      v_topic_id:=(v_item->>'topic_id')::uuid;
      if not exists(select 1 from course_topics where id=v_topic_id and course_id=p_course_id) then raise exception 'Question %: the selected topic does not belong to this course',v_i; end if;
    end if;
  end loop;
  insert into course_questions(course_id,topic,topic_id,purpose,question,options,correct_index,explanation,created_by)
  select p_course_id,coalesce(t.title,''),nullif(x.topic_id,'')::uuid,p_purpose,trim(x.question),
         array(select jsonb_array_elements_text(x.options)),x.correct_index,coalesce(trim(x.explanation),''),auth.uid()
  from jsonb_to_recordset(p_questions) as x(topic_id text,question text,options jsonb,correct_index integer,explanation text)
  left join course_topics t on t.id=nullif(x.topic_id,'')::uuid and t.course_id=p_course_id;
  return v_count;
end;
$$;

create or replace function public.submit_topic_completion_quiz(p_attempt_id uuid,p_answers jsonb)
returns jsonb language plpgsql security definer set search_path=public as $$
declare v_uid uuid:=auth.uid(); v_attempt public.course_topic_completion_attempts%rowtype; v_score int; v_passed boolean; v_course_complete boolean:=false;
begin
  if v_uid is null then raise exception 'Not authenticated'; end if;
  if jsonb_typeof(p_answers)<>'array' or jsonb_array_length(p_answers)<>10 then raise exception 'Answer all 10 questions before submitting'; end if;
  select * into v_attempt from public.course_topic_completion_attempts where id=p_attempt_id and profile_id=v_uid for update;
  if not found then raise exception 'Quiz attempt not found'; end if;
  if v_attempt.submitted_at is not null then raise exception 'This quiz attempt has already been submitted'; end if;
  if v_attempt.expires_at<now() then raise exception 'This quiz has expired. Start a new attempt'; end if;
  if not is_course_member(v_attempt.course_id) then raise exception 'Not authorized'; end if;
  if (select count(distinct (a.value->>'question_id')::uuid) from jsonb_array_elements(p_answers) a)<>10 then raise exception 'Each question must have one answer'; end if;
  if exists(select 1 from jsonb_array_elements(p_answers) a left join public.course_questions q on q.id=(a.value->>'question_id')::uuid
    where not ((a.value->>'question_id')::uuid=any(v_attempt.question_ids)) or q.id is null
      or coalesce((a.value->>'picked')::int,-1) not between 0 and case when nullif(trim(coalesce(q.options[3],'')),'') is null then 1 else 3 end
  ) then raise exception 'The submitted answers do not match this quiz'; end if;
  if exists(select 1 from unnest(v_attempt.question_ids) expected(id) where not exists(
    select 1 from jsonb_array_elements(p_answers) a where (a.value->>'question_id')::uuid=expected.id
  )) then raise exception 'Answer every question in this quiz'; end if;
  select count(*) into v_score from jsonb_array_elements(p_answers) a join public.course_questions q on q.id=(a.value->>'question_id')::uuid
   where q.id=any(v_attempt.question_ids) and q.correct_index=(a.value->>'picked')::int;
  v_passed:=v_score>=7;
  update public.course_topic_completion_attempts set submitted_at=now(),score=v_score,passed=v_passed where id=v_attempt.id;
  if v_passed then
    insert into public.course_topic_progress(topic_id,profile_id,course_id) values(v_attempt.topic_id,v_uid,v_attempt.course_id) on conflict(topic_id,profile_id) do nothing;
    v_course_complete:=course_completed(v_attempt.course_id,v_uid);
  end if;
  return jsonb_build_object('score',v_score,'total',10,'pass_mark',7,'passed',v_passed,'course_complete',v_course_complete);
end;
$$;

create or replace function public.submit_course_daily_answer(p_question_id uuid,p_picked int)
returns jsonb language plpgsql security definer set search_path=public as $$
declare v_q public.course_questions; v_prev public.course_daily_answers; v_attempt public.course_daily_quiz_attempts; v_ok boolean; v_pts int:=0; v_total int; v_today int;
begin
  select * into v_q from public.course_questions where id=p_question_id and purpose='daily';
  if not found or not public.is_course_member(v_q.course_id) then raise exception 'Question not found'; end if;
  if p_picked is null or p_picked not between 0 and case when nullif(trim(coalesce(v_q.options[3],'')),'') is null then 1 else 3 end then raise exception 'Choose one of the available answer options'; end if;
  select * into v_attempt from public.course_daily_quiz_attempts where profile_id=auth.uid() and course_id=v_q.course_id and quiz_date=current_date and p_question_id=any(question_ids) for update;
  if not found then raise exception 'Start today''s quiz before answering. This quiz cannot be reopened after it has been started'; end if;
  select * into v_prev from public.course_daily_answers where question_id=p_question_id and profile_id=auth.uid();
  if found then return jsonb_build_object('already_answered',true,'is_correct',v_prev.correct,'correct_index',v_q.correct_index,'explanation',v_q.explanation,'points_earned',0); end if;
  select count(*) into v_today from public.course_daily_answers where profile_id=auth.uid() and course_id=v_q.course_id and answered_on=current_date;
  if v_today>=5 then raise exception 'You have finished today''s quiz for this course. Come back tomorrow'; end if;
  v_ok:=(p_picked=v_q.correct_index);
  insert into public.course_daily_answers(question_id,profile_id,course_id,picked,correct) values(p_question_id,auth.uid(),v_q.course_id,p_picked,v_ok);
  if v_ok then v_pts:=10; update public.profiles set total_points=total_points+v_pts where id=auth.uid() returning total_points into v_total; end if;
  update public.course_daily_quiz_attempts a set completed_at=now() where a.id=v_attempt.id and a.completed_at is null and not exists(
    select 1 from unnest(v_attempt.question_ids) selected(question_id) where not exists(
      select 1 from public.course_daily_answers answer where answer.question_id=selected.question_id and answer.profile_id=auth.uid() and answer.answered_on=current_date
    )
  );
  return jsonb_build_object('already_answered',false,'is_correct',v_ok,'correct_index',v_q.correct_index,'explanation',v_q.explanation,'points_earned',v_pts,'total_points',v_total);
end;
$$;

create or replace function submit_course_exam(p_exam_id uuid,p_answers jsonb)
returns jsonb language plpgsql security definer set search_path=public as $$
declare v_exam course_exams; v_att course_exam_attempts; v_deadline timestamptz; v_total int; v_correct int; v_pts int; v_new_total int;
begin
  select * into v_exam from course_exams where id=p_exam_id;
  if not found or not is_course_member(v_exam.course_id) then raise exception 'Not found'; end if;
  select * into v_att from course_exam_attempts where exam_id=p_exam_id and profile_id=auth.uid() for update;
  if not found then raise exception 'Start it first'; end if;
  if v_att.submitted_at is not null then raise exception 'You have already submitted this'; end if;
  v_deadline:=least(v_att.started_at+make_interval(mins=>v_exam.duration_minutes),v_exam.ends_at);
  if now()>v_deadline+interval '60 seconds' then raise exception 'Time was up, so this attempt was not recorded'; end if;
  v_total:=jsonb_array_length(v_exam.questions);
  if jsonb_typeof(p_answers) is distinct from 'array' or jsonb_array_length(p_answers)<>v_total then raise exception 'Answers do not match'; end if;
  if exists(
    select 1 from jsonb_array_elements(p_answers) with ordinality a(value,n)
    join jsonb_array_elements(v_exam.questions) with ordinality q(value,n) using(n)
    where a.value<>'null'::jsonb and (jsonb_typeof(a.value)<>'number' or (a.value::text)::int not between 0 and
      case when coalesce(q.value->'options'->>2,'')='' and coalesce(q.value->'options'->>3,'')='' then 1 else 3 end)
  ) then raise exception 'One or more answers do not match the available options'; end if;
  select count(*) into v_correct from jsonb_array_elements(v_exam.questions) with ordinality t(e,n) where (p_answers->(n::int-1))::text=(e->>'correct');
  update course_exam_attempts set submitted_at=now(),answers=p_answers,correct=v_correct,total=v_total where exam_id=p_exam_id and profile_id=auth.uid();
  v_pts:=v_correct*exam_points_per_question(v_exam.kind);
  update profiles set total_points=total_points+v_pts where id=auth.uid() returning total_points into v_new_total;
  return jsonb_build_object('correct',v_correct,'total',v_total,'points_earned',v_pts,'total_points',v_new_total);
end;
$$;

-- ── Online classes ──
create table if not exists public.course_live_classes(
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  title text not null check(char_length(trim(title)) between 2 and 120),
  description text not null default '' check(char_length(description)<=1000),
  meet_url text not null check(meet_url ~* '^https://meet[.]google[.]com/[a-z0-9-]+([?][^[:space:]]*)?$'),
  starts_at timestamptz not null,
  duration_minutes int not null check(duration_minutes between 15 and 240),
  created_by uuid not null references public.profiles(id),
  created_at timestamptz not null default now()
);
create index if not exists idx_course_live_classes_course_start on public.course_live_classes(course_id,starts_at);
alter table public.course_live_classes enable row level security;
revoke all on table public.course_live_classes from anon, authenticated;
-- No direct table policies: access is through the authenticated security-definer RPCs below.

create or replace function public.staff_save_course_live_class(p_id uuid,p_course_id uuid,p_title text,p_description text,p_meet_url text,p_starts_at timestamptz,p_duration_minutes int)
returns uuid language plpgsql security definer set search_path=public as $$
declare v_id uuid;
begin
  if not is_course_staff(p_course_id) then raise exception 'Not authorized'; end if;
  if char_length(trim(coalesce(p_title,''))) not between 2 and 120 then raise exception 'Class title must contain 2 to 120 characters'; end if;
  if char_length(coalesce(p_description,''))>1000 then raise exception 'Description is too long'; end if;
  if coalesce(p_meet_url,'') !~* '^https://meet[.]google[.]com/[a-z0-9-]+([?][^[:space:]]*)?$' then raise exception 'Enter a valid Google Meet link'; end if;
  if p_starts_at is null or p_starts_at<=now() then raise exception 'Choose a future class start time'; end if;
  if p_duration_minutes is null or p_duration_minutes not between 15 and 240 then raise exception 'Duration must be between 15 and 240 minutes'; end if;
  if p_id is null then
    insert into public.course_live_classes(course_id,title,description,meet_url,starts_at,duration_minutes,created_by)
    values(p_course_id,trim(p_title),coalesce(trim(p_description),''),trim(p_meet_url),p_starts_at,p_duration_minutes,auth.uid()) returning id into v_id;
  else
    update public.course_live_classes set title=trim(p_title),description=coalesce(trim(p_description),''),meet_url=trim(p_meet_url),starts_at=p_starts_at,duration_minutes=p_duration_minutes
    where id=p_id and course_id=p_course_id returning id into v_id;
    if v_id is null then raise exception 'Live class not found'; end if;
  end if;
  return v_id;
end;
$$;

create or replace function public.get_course_live_classes(p_course_id uuid)
returns jsonb language plpgsql security definer set search_path=public as $$
begin
  if not (is_course_staff(p_course_id) or is_course_member(p_course_id)) then raise exception 'Not authorized'; end if;
  return coalesce((select jsonb_agg(to_jsonb(x) order by x.starts_at) from(
    select id,course_id,title,description,meet_url,starts_at,duration_minutes,created_at
    from public.course_live_classes where course_id=p_course_id and starts_at>=now()-interval '7 days'
    order by starts_at limit 50
  ) x),'[]'::jsonb);
end;
$$;

create or replace function public.staff_delete_course_live_class(p_id uuid)
returns void language plpgsql security definer set search_path=public as $$
declare v_course_id uuid;
begin
  select course_id into v_course_id from public.course_live_classes where id=p_id;
  if v_course_id is null or not is_course_staff(v_course_id) then raise exception 'Live class not found'; end if;
  delete from public.course_live_classes where id=p_id;
end;
$$;

revoke all on function staff_save_question(uuid,uuid,uuid,text,text,text[],integer,text) from public;
grant execute on function staff_save_question(uuid,uuid,uuid,text,text,text[],integer,text) to authenticated;
revoke all on function staff_save_questions_bulk(uuid,text,jsonb) from public;
grant execute on function staff_save_questions_bulk(uuid,text,jsonb) to authenticated;
revoke all on function public.submit_topic_completion_quiz(uuid,jsonb) from public;
grant execute on function public.submit_topic_completion_quiz(uuid,jsonb) to authenticated;
revoke all on function public.submit_course_daily_answer(uuid,integer) from public;
grant execute on function public.submit_course_daily_answer(uuid,integer) to authenticated;
revoke all on function submit_course_exam(uuid,jsonb) from public;
grant execute on function submit_course_exam(uuid,jsonb) to authenticated;
revoke all on function public.staff_save_course_live_class(uuid,uuid,text,text,text,timestamptz,integer) from public;
grant execute on function public.staff_save_course_live_class(uuid,uuid,text,text,text,timestamptz,integer) to authenticated;
revoke all on function public.get_course_live_classes(uuid) from public;
grant execute on function public.get_course_live_classes(uuid) to authenticated;
revoke all on function public.staff_delete_course_live_class(uuid) from public;
grant execute on function public.staff_delete_course_live_class(uuid) to authenticated;
notify pgrst,'reload schema';
