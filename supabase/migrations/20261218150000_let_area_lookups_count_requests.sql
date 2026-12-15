-- Letting the 18+ area's two lookups count requests through the API.
--
-- public.get_experience_themes() and public.get_experience_options() count each call against the
-- player's allowance (private.take_allowance(), which writes a row), as every lookup a player can
-- repeat does. add_themed_experiences.sql declared them stable. The API (PostgREST) runs a stable
-- function in a read-only transaction, so on Supabase each call failed with "cannot execute INSERT
-- in a read-only transaction", and the area's pages couldn't load. The tests on this computer run
-- every function read-write, so they didn't show it; the test project did, on 15 December 2026.
--
-- Declared volatile, as every other function that counts requests is, the API runs them
-- read-write. Nothing else about them changes: what they return, who can call them, their checks.
--
-- To undo this: alter function public.get_experience_themes() stable; alter function
-- public.get_experience_options(uuid) stable. docs/milestone-2/step-7/rollback.sql does it.

alter function public.get_experience_themes() volatile;
alter function public.get_experience_options(uuid) volatile;
