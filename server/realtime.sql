-- Supabase only. Who may use the live line of a group ride: its members, and nobody else. The channel is named group:<group id>.
-- Also turn off "Allow public access" in the project's Realtime settings, or private channels are not enforced.
create policy "group riders listen" on realtime.messages for select to authenticated using(extension='broadcast' and exists(select 1 from public.members m where m."user"=(select auth.uid()) and 'group:'||m."group"=(select realtime.topic())));
create policy "group riders talk" on realtime.messages for insert to authenticated with check(extension='broadcast' and exists(select 1 from public.members m where m."user"=(select auth.uid()) and 'group:'||m."group"=(select realtime.topic())));
