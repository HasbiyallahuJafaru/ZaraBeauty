# Putting the shop online

The shop runs as two Cloudflare Workers:

| Part | Folder | Runs as |
| --- | --- | --- |
| Shop website | `apps/storefront` | A Worker, built with OpenNext |
| Backend and admin | `apps/backend` | A container, started by the Worker in `apps/backend-worker` |

The database is on Neon, Redis is on Upstash, and uploaded photos are in Cloudflare R2.

This guide uses `example.com`. Replace it with your domain everywhere:

- `example.com`: the shop
- `api.example.com`: the backend, with the admin at `api.example.com/app`
- `images.example.com`: uploaded photos

## Before you start

- **Your domain, added to Cloudflare.** The shop and the backend must share one domain, or admin login won't work.
- **The Workers Paid plan** (from $5 a month). Containers need it.
- **Docker Desktop, running.** It builds the backend image. Leave about 5 GB of disk space free.
- **Keep secrets in the env files only.** Don't paste them into chats, documents or `wrangler.jsonc`.

### What it costs

The backend stays on all the time, because it also handles payment notifications and background jobs. At the prices Cloudflare listed on 24 December 2026, a container with 4 GB of memory costs about $30 a month on top of the $5 plan. Neon and Upstash are billed separately.

On Upstash, choose a **fixed-price plan**. The backend checks Redis constantly, even when the shop is quiet, so paying per request can cost more than expected.

### If downloads fail with a certificate error

Avast replaces website certificates, which stops pnpm on this computer. In Git Bash, run this first:

```bash
export NODE_EXTRA_CA_CERTS="C:/Users/USER/.certs/windows-roots.pem"
export npm_config_cafile="C:/Users/USER/.certs/windows-roots.pem"
```

Never turn certificate checking off to get around this.

## 1. Create the accounts and storage

1. **Neon:** create a project in a European region. Copy the **direct** connection string, not the pooled one.
2. **Upstash:** create a Redis database in a nearby region. Leave eviction off. Copy the address that starts with `rediss://`.
3. **Cloudflare:** sign in and create the two storage buckets:

   ```bash
   cd apps/backend-worker
   pnpm exec wrangler login
   pnpm exec wrangler r2 bucket create zarabeauty-uploads
   pnpm exec wrangler r2 bucket create zarabeauty-next-cache
   ```

4. In the Cloudflare dashboard, open **R2 > zarabeauty-uploads > Settings** and add `images.example.com` as a custom domain. Keep `zarabeauty-next-cache` private.
5. In **R2 > API tokens**, create a token with **Object Read & Write** on `zarabeauty-uploads` only. Copy its key ID, secret and endpoint.

Everything in the uploads bucket can be opened by anyone who has the link. That includes files the admin exports, such as order lists, so delete exports once you've downloaded them.

## 2. Fill in the backend settings

Copy `apps/backend/.env.template` to `apps/backend/.env.production` and fill it in:

| Setting | Value |
| --- | --- |
| `STORE_CORS` | `https://example.com` |
| `ADMIN_CORS` | `https://api.example.com` |
| `AUTH_CORS` | `https://example.com,https://api.example.com` |
| `STOREFRONT_URL` | `https://example.com` |
| `JWT_SECRET`, `COOKIE_SECRET` | Two different random values. Run the command below twice. |
| `DATABASE_URL` | The Neon connection string |
| `REDIS_URL` | The Upstash address |
| `PAYSTACK_SECRET_KEY` | Your `sk_test_...` key for now |
| `S3_BUCKET` | `zarabeauty-uploads` |
| `S3_ENDPOINT` | The R2 endpoint, without the bucket name |
| `S3_FILE_URL` | `https://images.example.com` |
| `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY` | From the R2 token |

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Delete the `DB_NAME` and `GLOBALPAY_API_KEY` lines.

## 3. Prepare the database

This creates the tables, the Nigeria region, the delivery options and the sample products. Run it again before any deploy that changes the database.

```bash
cd apps/backend
NODE_ENV=production pnpm exec medusa db:migrate
NODE_ENV=production pnpm exec medusa user -e you@example.com -p "a strong password"
```

The second command creates your admin login.

## 4. Deploy the backend

1. In `apps/backend-worker/wrangler.jsonc`, uncomment `routes` and set it to `api.example.com`.
2. Start Docker Desktop, then run:

   ```bash
   cd apps/backend-worker
   pnpm run deploy --secrets-file ../backend/.env.production
   ```

3. Open `https://api.example.com/health`. The first start can take a few minutes. It should say `OK`.
4. Sign in at `https://api.example.com/app`. Under **Settings > Publishable API keys**, copy the "Storefront" key.

## 5. Deploy the shop

1. Copy `apps/storefront/.env.template` to `apps/storefront/.env.production.local`. The name matters: with any other name, the live shop could pick up this computer's settings.
2. Set `NEXT_PUBLIC_MEDUSA_BACKEND_URL` to `https://api.example.com`, `NEXT_PUBLIC_BASE_URL` to `https://example.com`, and paste in the publishable key. Add your business details.
3. In `apps/storefront/wrangler.jsonc`, uncomment `routes` and set it to `example.com`.
4. Run:

   ```bash
   cd apps/storefront
   pnpm run cf:deploy
   ```

These settings are built into the site, so deploy again after changing any of them.

## 6. Connect Paystack

In the Paystack dashboard, under **Settings > API Keys & Webhooks**, set the webhook URL to:

```text
https://api.example.com/hooks/payment/paystack_paystack
```

Test mode and live mode each have their own webhook setting. Set both.

## 7. Check it before you open

- [ ] The home, shop and product pages load, and photos show.
- [ ] You can add to the bag, change the quantity and remove an item.
- [ ] You can create an account and sign in.
- [ ] A Paystack **test** payment works from start to finish, and the order appears in the admin.
- [ ] Cancelling a payment brings you back to checkout without creating an order.
- [ ] A photo uploaded in the admin appears in the shop, and its address starts with `https://images.example.com`.
- [ ] Your phone shows everything correctly.

Then, before taking real orders:

- [ ] Replace the sample products and prices, and approve the text marked `COPY: Review before shipping`.
- [ ] Set up order emails. The shop doesn't send any yet.
- [ ] Put your `sk_live_...` key in `.env.production` and deploy the backend again.

## Day to day

- **Update the backend:** run step 3's `db:migrate` if the database changed, then step 4's deploy command. The backend restarts, so the shop and admin can be unavailable for a few minutes. Choose a quiet time.
- **Update the shop:** run `pnpm run cf:deploy` in `apps/storefront`. There's no downtime.
- **See errors:** run `pnpm run logs` in `apps/backend-worker`, or open the Worker's logs in the Cloudflare dashboard.
- **"The shop is starting up" won't go away:** check the logs. `Missing settings` names any value that isn't set.
- **Undo a bad update:** run `pnpm exec wrangler rollback` in that part's folder. This doesn't undo database changes.
