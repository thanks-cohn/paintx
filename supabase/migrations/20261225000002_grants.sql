-- Execute as database owner. Grant this group only to the dedicated runtime login.
begin;
create role paintx_licensing_runtime nologin;
grant usage on schema licensing to paintx_licensing_runtime;
grant select on all tables in schema licensing to paintx_licensing_runtime;
grant insert,delete on licensing.nonces to paintx_licensing_runtime;
grant insert on licensing.orders,licensing.slots,licensing.mail,licensing.events to paintx_licensing_runtime;
grant update(session,payment,license,state) on licensing.orders to paintx_licensing_runtime;
grant update(id,done) on licensing.events to paintx_licensing_runtime;
grant update(sent,ready,next_at,tries),delete on licensing.mail to paintx_licensing_runtime;
do $block$
declare t text;
begin
 foreach t in array array['origin','admission','orders','slots','nonces','events','mail'] loop
 execute format('alter table licensing.%I enable row level security',t);
 execute format('create policy runtime_only on licensing.%I to paintx_licensing_runtime using (true) with check (true)',t);
 end loop;
end $block$;
commit;
