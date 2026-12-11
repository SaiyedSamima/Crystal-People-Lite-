
alter table reviews add column if not exists goals text[] not null default '{}';
grant all on table public.reviews to service_role;
grant usage, select on all sequences in schema public to service_role;

-- Demo goals for last month's reviews, so the follow-up feature has something to show
update reviews set goals = array['Use the pre-send checklist on every client file','Confirm totals with a second person before sending']
  where employee_id = 'e02' and month = '2026-11';
update reviews set goals = array['Document the automated stock summary for the team']
  where employee_id = 'e01' and month = '2026-11';
