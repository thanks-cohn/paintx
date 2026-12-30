-- Additive. Keep these interlocks during an Edge rollback, including for old clients.
begin;
create table licensing.abandoned (
  fp text not null, recovery text not null, primary key(fp,recovery)
);
alter table licensing.abandoned enable row level security;
revoke all on licensing.abandoned from public, anon, authenticated;
grant select,insert on licensing.abandoned to paintx_licensing_runtime;
create policy runtime_only on licensing.abandoned to paintx_licensing_runtime using(true) with check(true);

-- All three writers take the same transaction lock. Volatile trigger queries see
-- the winner's commit after waiting under the runtime's READ COMMITTED isolation.
create function licensing.serialize_installation() returns trigger
language plpgsql set search_path = pg_catalog as $$
begin
  perform pg_advisory_xact_lock(hashtextextended(new.fp, 0));
  if tg_table_name = 'orders' then
    if exists(select from licensing.abandoned where fp=new.fp and recovery=new.recovery)
       or exists(select from licensing.slots where fp=new.fp and active) then
      raise exception 'installation conflict';
    end if;
  elsif tg_table_name = 'slots' then
    if exists(select from licensing.orders where fp=new.fp and
       (state='pending' or (state='paid' and license is distinct from new.license)))
       or exists(select from licensing.slots where fp=new.fp and active and license<>new.license) then
      raise exception 'installation conflict';
    end if;
  elsif exists(select from licensing.orders where recovery=new.recovery or
      (fp=new.fp and state in ('pending','paid'))) then
    raise exception 'installation conflict';
  end if;
  return new;
end $$;
revoke all on function licensing.serialize_installation() from public;
create trigger serialize_purchase before insert on licensing.orders
  for each row execute function licensing.serialize_installation();
create trigger serialize_restore before insert on licensing.slots
  for each row execute function licensing.serialize_installation();
create trigger serialize_abandon before insert on licensing.abandoned
  for each row execute function licensing.serialize_installation();
commit;
