create table if not exists reviews (
  id             bigint generated always as identity primary key,
  employee_id    text not null,
  month          text not null check (month ~ '^\d{4}-(0[1-9]|1[0-2])$'),
  output_quality int  not null check (output_quality between 1 and 5),
  attendance     int  not null check (attendance between 1 and 5),
  teamwork       int  not null check (teamwork between 1 and 5),
  comment        text not null,
  created_at     timestamptz not null default now(),
  unique (employee_id, month)
);

-- No policies: only the server (service role key) can read or write.
alter table reviews enable row level security;

-- Demo history for three employees
insert into reviews (employee_id, month, output_quality, attendance, teamwork, comment) values
 ('e01','2026-09',3,4,4,'Delivered the vendor report on time but two sections needed rework. Helpful in stand-ups.'),
 ('e01','2026-10',4,4,4,'Reconciliation sheet had no errors this month. Volunteered to train the new joiner.'),
 ('e01','2026-11',5,4,5,'Automated the weekly stock summary, saving about 3 hours a week. Paired with two teammates.'),
 ('e02','2026-09',4,5,3,'Strong, accurate work. Rarely joins team discussions.'),
 ('e02','2026-10',3,3,3,'Missed the 15 Oct invoice deadline and arrived late four times.'),
 ('e02','2026-11',2,3,3,'Three client files went out with wrong totals. We agreed on a checklist before sending.'),
 ('e03','2026-10',4,4,5,'Handled the audit requests quickly and kept the team updated.'),
 ('e03','2026-11',4,5,5,'Closed all audit follow-ups. Colleagues ask for their help often.')
on conflict (employee_id, month) do nothing;
