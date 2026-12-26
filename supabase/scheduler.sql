-- Requires pg_cron, pg_net and Vault. Run once after secret setup.
select cron.schedule('paintx-licensing-expiry','* * * * *',
 $$delete from licensing.mail where expires<=clock_timestamp()$$);
select cron.schedule('paintx-licensing-mail','* * * * *',
 $$select net.http_post(
 url:=(select issuer from licensing.origin)||'/mail',
 headers:=jsonb_build_object('Authorization','Bearer '||(select decrypted_secret from vault.decrypted_secrets where name='paintx_v2_worker')),
 body:='{}'::jsonb,timeout_milliseconds:=60000)$$);
