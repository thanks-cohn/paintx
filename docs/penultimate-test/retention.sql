-- Sandbox only. Existing pg_cron maintenance account, no runtime DELETE grant.
select cron.schedule('paintx-sandbox-budget-expiry','* * * * *',$job$
  delete from licensing.public_budget where scope in (
    select scope from licensing.public_budget
    where scope like 'sb:%' and bucket < now() - interval '1 hour'
    order by bucket limit 512 for update skip locked
  )
$job$);
