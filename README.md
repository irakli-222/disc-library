# Disc library

Office library of PS5/Xbox game discs: lend, give away or swap.
Next.js (App Router) + Payload CMS 3 + PostgreSQL 16 + Tailwind 4, the same stack as heating-catalog.

## Development

```bash
cp .env.example .env            # then set the password (twice) and PAYLOAD_SECRET
docker compose up -d            # dev database on port 5433
npm install
npm run payload migrate
npm run dev                     # http://localhost:3002, admin: /admin
npm test
```

| Where | What |
|---|---|
| `src/lib/rules.ts` | Who may do what with a disc (used by the page and the server) |
| `src/lib/actions.ts` | Server actions: the only way the website writes to the database |
| `src/lib/ka.ts` | All Georgian texts |
| `src/collections/Discs.ts` | The `discs` table |

Changing the table: edit the collection, then `npm run payload migrate:create <name>`,
`npm run payload migrate` and `npm run generate:types`. Production migrates itself on start.

## Good to know

There is no login, so names are trusted: anyone who can open the site can type a colleague's
name and act as them. Share the address only within the office. Admins can correct any
record in `/admin`.

## Deploy to Hetzner

### 1. Free domain

- **DuckDNS**: sign in at duckdns.org, create a name, set its IP to the server's.
- **sslip.io**: nothing to register. `discs.1-2-3-4.sslip.io` already points to `1.2.3.4`.

### 2a. Same server as heating-catalog

Its Caddy already owns ports 80/443, so it serves this site too.

```bash
SITE_ADDRESS=<your-domain> DEPLOY_HOST=root@<server-ip> bash deploy/deploy.sh shared
```

Then, in the **heating-catalog** repo, add this to `deploy/Caddyfile` and run its `deploy/deploy.sh`:

```
<your-domain> {
	encode zstd gzip
	reverse_proxy discs:3000
}
```

### 2b. A separate server

Install Docker, open ports 80 and 443, then:

```bash
SITE_ADDRESS=<your-domain> DEPLOY_HOST=root@<server-ip> bash deploy/deploy.sh own
```

Both use the SSH key `~/.ssh/heating_deploy`; set `DEPLOY_KEY` to use another.

### 3. Create the admin user immediately

Open `https://<your-domain>/admin`. Until the first user exists, **anyone** who opens that
page can create it.

### Updates and backups

Run the same deploy command again (`SITE_ADDRESS` is only needed the first time or to change it).
For nightly backups, add to `crontab -e` on the server:

```
30 3 * * * bash /opt/disc-library/app/deploy/backup.sh >> /var/log/disc-backup.log 2>&1
```
