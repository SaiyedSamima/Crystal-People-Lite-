# Why AI is used this way

A check-in is only as useful as its comment. So the main AI feature works at the moment of writing: on submit, it checks whether the comment supports the scores, is specific, and is about work. It can suggest clearer wording, with placeholders instead of invented details. The manager always decides, and an AI outage never blocks saving.

The third feature closes the loop. When a review is saved, the AI pulls out up to two next-month goals from the comment. Next month, the manager sees those goals above the new comment and can check the draft for evidence of progress. Goals are stored with the review, so the AI only judges text, never remembers anything.

A fourth feature prepares a manager for a 1:1 by linking score changes to what the comments say and suggesting two questions.

The last feature turns the last three reviews into a short trend and up to three next actions, for the employee and the manager.

"Who hasn't been reviewed this month?" is answered with a plain database count, because it needs no AI. Employee names are not sent as separate fields to the AI provider, though a comment may contain them.

# With more time
- Real authentication (Supabase Auth) and several managers with their own teams
- A set of sample reviews to measure how often the check is right or wrong
- Rate limiting on the AI route
- Saved summaries, so they are not regenerated on every click
- An edit history for reviews
