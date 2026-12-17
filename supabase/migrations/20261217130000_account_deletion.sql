-- Account deletion (profile page). Deleting a user must remove everything they own.
-- Before this, a claimed guest session blocked the delete: the foreign key tried to set
-- claimed_by to null, which the claimed_by/claimed_at check rejects. Claimed sessions are
-- now deleted with the account.
alter table public.guest_sessions drop constraint guest_sessions_claimed_by_fkey;
alter table public.guest_sessions
  add constraint guest_sessions_claimed_by_fkey foreign key (claimed_by) references auth.users on delete cascade;
