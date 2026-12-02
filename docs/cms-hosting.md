# Host the CMS

Production uses the public site's Vercel deployment and the chapter's Supabase project. The public site can start before CMS credentials are configured. Use a separate project and an exact HTTPS preview origin to exercise these steps before production.

## Connect the application

1. Review the linked project's migration history and the dry run described in the repository README. Apply the additive CMS migrations in timestamp order. They create the access and publication functions, private media bucket and scheduling queue alongside the existing counter.
2. Set these server environment variables for the intended Vercel environment, then redeploy. Scope preview credentials to the preview project.

| Variable | Production value |
| --- | --- |
| `CMS_APP_ORIGIN` | `https://www.gdgocplm.org` |
| `CMS_SUPABASE_URL` | The project’s HTTPS API origin |
| `CMS_SUPABASE_PUBLISHABLE_KEY` | The project’s publishable API key |
| `CMS_SUPABASE_SECRET_KEY` | The project’s server secret API key |
| `CMS_SCHEDULER_SECRET` | A separate random secret, generated from at least 32 random bytes |

3. In Supabase Auth, configure the site URL and add the exact `https://www.gdgocplm.org/admin/auth/callback` redirect. Enable the Google provider with its OAuth client ID and secret. Register Supabase's provider callback, `https://<project-ref>.supabase.co/auth/v1/callback`, in the Google OAuth client.
4. Enable the **Before User Created** Postgres hook `public.cms_before_user_created` and Google signup. Disable email, anonymous and other signup methods for this CMS project. This hook governs new accounts project-wide, so check existing Auth consumers before enabling it on a shared project.
5. As the trusted database operator, call `cms_private.invite_operator_admin` with the approved first officer’s Google email. Sign in at `/admin` with that address. The hook checks the invitation and the callback binds the verified identity. Production session cookies are HTTPS-only, HTTP-only, SameSite Lax and scoped to `/admin`. [Supabase Google Auth setup](https://supabase.com/docs/guides/auth/social-login/auth-google)

## Activate scheduled publications

Enable Supabase Cron (`pg_cron`) and `pg_net`. In Supabase Vault, create entries named `cms_app_origin` and `cms_scheduler_secret` with the same values as the matching Vercel settings. Run this once in the target project's SQL editor. Running it again updates the same named job.

```sql
select cron.schedule(
  'gdgoc-cms-publications',
  '* * * * *',
  $job$
    select net.http_post(
      url := rtrim((select decrypted_secret from vault.decrypted_secrets where name = 'cms_app_origin'), '/')
             || '/api/cms/scheduler/run',
      headers := jsonb_build_object(
        'Content-Type', 'application/json',
        'Authorization', 'Bearer ' || (select decrypted_secret from vault.decrypted_secrets where name = 'cms_scheduler_secret')
      ),
      body := '{}'::jsonb,
      timeout_milliseconds := 55000
    );
  $job$
);
```

The job checks once per minute, processes up to 25 due items, and retries unfinished work on the next pass. It acknowledges a publication’s cache refresh after a separate request observes the changed cache generation. A healthy invocation returns HTTP 204. Check the Cron run history and corresponding HTTP results in `net._http_response`. A 403 indicates that the origin or shared secret does not match. To pause the worker, run `select cron.unschedule('gdgoc-cms-publications');` and keep its queued jobs. [Supabase scheduled HTTP calls](https://supabase.com/docs/guides/functions/schedule-functions)

## Verify one officer workflow

Sign in, save a draft Zine, and upload a valid PDF between 5 and 10 MiB. Open the private preview, publish the issue, and download the exact PDF in a signed-out window. Schedule an unpublish for the next minute. After the worker completes, both the public issue and the public download should return 404. The officer should still see the saved draft.

Uploads over 4 MiB use a signed, write-only destination in the private bucket. The server rechecks the editor’s access, validates the bytes, and writes an immutable version. The worker removes abandoned staging objects after their upload URLs expire. Each download checks the current revision’s visibility and streams the validated bytes. [Supabase signed uploads](https://supabase.com/docs/reference/javascript/storage-from-createsigneduploadurl) · [Vercel Functions limits](https://vercel.com/docs/functions/limitations)
