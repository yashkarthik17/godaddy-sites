# GoDaddy site deploys

This repo holds the ready-to-serve files for two live websites hosted on GoDaddy
(Web Hosting Plus plan, cPanel). GoDaddy pulls from this repo, branch `main`.

| Folder   | Live site        | Folder on the GoDaddy server       |
|----------|------------------|------------------------------------|
| `ahg/`   | officialahg.org  | `public_html/officialahg.org`      |
| `gywbt/` | gywbt.com        | `public_html/gywbt.com`            |

**Pushing here does NOT update the live sites by itself.** After every push,
someone has to do the two clicks in GoDaddy described under "Make it live".

## Rules for anyone (or any AI agent) pushing here

1. Clone this repo and work inside the clone. Never force-push.
2. Each folder is the website root exactly as served:
   `gywbt/index.html`, `gywbt/assets/...`, `ahg/index.html`, and so on.
3. Only add or replace the files you actually changed. Do not replace a whole
   site folder with your own copy: the live version may contain newer work
   than your machine has, and you would roll the site back.
4. Do not touch these unless you were asked to change the deploy itself:
   - `.cpanel.yml` (tells GoDaddy where to copy each folder)
   - `ahg/.htaccess` and `gywbt/.htaccess` (server settings: video file types, caching)
5. GYWBT only: when you change a `.js` or `.css` file, bump its `?v=` number in
   every HTML file that loads it, or visitors keep the old cached copy.
6. No build files, no source projects, no `work/` folders, no secrets or API
   keys. Everything in this repo is public and is served to visitors as-is.
7. Keep single files under 100 MB (GitHub rejects larger ones).

## Updating a site

### GYWBT (plain HTML/JS, no build step)
Copy the changed files into `gywbt/` at the same relative path, commit, push
to `main`.

### Alta Humanitarian Group (React + Vite, needs a build)
The source is the separate `AltaHumanGroup` repo. In that project:

```
npm ci
npm run build
```

Then replace the contents of `ahg/` with the contents of `dist/`, keeping
`ahg/.htaccess`. Commit and push to `main`.

## Make it live (in GoDaddy)

1. Sign in at godaddy.com, go to My Products, then Web Hosting.
2. On the plan named **fortunetaxmanagement.com** (Web Hosting Plus), click
   **Manage**, then **cPanel Admin**, then **Open cPanel Admin**.
3. Open **Git Version Control**.
4. On the `godaddy-sites` row click **Manage**, then the **Pull or Deploy** tab.
5. Click **Update from Remote** (fetches what was pushed here).
6. Click **Deploy HEAD Commit** (copies the files into the live folders).

The sites update within a minute or so. Check https://gywbt.com and
https://officialahg.org afterwards; hard-refresh (Ctrl+F5) to skip your cache.

## Good to know

- The deploy copies files over the live ones but never deletes. If you remove
  a file from this repo it stays on the live site until someone deletes it in
  cPanel's File Manager.
- "Deploy HEAD Commit" refuses to run if someone edited files directly inside
  the server's copy of this repo. Always change files here, not on the server.
- The other sites on the same hosting plan (fortunetaxmanagement.com,
  alliancetaxgroup.com, antinegrophilia.com) are not part of this repo. Leave
  their folders alone.
- The previous WordPress site for officialahg.org is kept as a backup on the
  server at `site-backups/officialahg.org` (outside the public web folder).
