# GoDaddy site deploys

Built, ready-to-serve files for two sites hosted on GoDaddy cPanel.

- `ahg/` -> officialahg.org (built from the AltaHumanGroup repo with `npm run build`)
- `gywbt/` -> gywbt.com (copy of `gywbt-site/Website` without the `work` folders)

To deploy: push to `main`, then in cPanel > Git Version Control > Manage > Pull or Deploy:
click "Update from Remote", then "Deploy HEAD Commit". `.cpanel.yml` does the copying.
