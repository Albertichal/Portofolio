# Managing content (projects & certificates)

Projects (Slide 4 "Selected Work") and certificates (Slide 5 "Certificates") are loaded
from Supabase. You can add, hide and reorder them in the Supabase dashboard: no code, no
redeploy. The page is regenerated at most once every **60 seconds**, so a change shows up
on the live site in about a minute (reload the page after that).

If Supabase is unreachable or the env vars are missing, the site falls back to the static
data in `app/data/projects.ts` and `app/data/certificates.ts`, so the page is never empty.

All visitor-facing text (names, titles, descriptions) must be in **English**.

---

## 1. Database setup (already done on 2026-12-14)

The migration `supabase/migrations/20261214000000_content_and_certificate_likes.sql`
has already been run on the production database. You only need it again for a new
Supabase project (SQL Editor → paste the file → **Run**; it is safe to run twice).

What it adds on top of the original stats system (`views`, `likes`, `counters`,
`register_view`, `get_stats`, `toggle_like`):

- tables `projects` and `certificates` (the public can only read rows with `is_published = true`),
- the two existing projects as seed rows (`albertichal`, `altrack`),
- public storage buckets `certificates` and `projects` (images only, max 5 MB; files open by public URL, the bucket cannot be listed),
- table `certificate_likes`, the same shape as `likes`, plus RPC `toggle_certificate_like`,
- `toggle_like` now accepts any published id in `projects` (instead of a hard-coded list),
- `get_stats` also returns `certificate_likes` and `certificate_mine`. Views stay one counter for the whole site.

Backups taken right before the migration live in `supabase/backup/`
(`20261214_functions_before.sql` = old function definitions; the table dump
`20261214_data_before.sql` stays local and is not committed because the repo is public).

---

## 2. Add a certificate

1. **Prepare the image:** landscape (about 1.414 : 1, like A4), around **1200–1600 px wide**, `.webp` or `.jpg`, under 5 MB.
2. **Upload:** Storage → bucket **`certificates`** → **Upload file**.
3. **Copy the public URL:** click the file → **Get URL** / **Copy URL**. It looks like
   `https://<project>.supabase.co/storage/v1/object/public/certificates/aws-cloud.webp`.
4. **Add a row:** Table Editor → **`certificates`** → **Insert row**:

| column | example | notes |
|---|---|---|
| `id` | `aws-cloud` | unique, lowercase, no spaces; never change it later (likes are stored per id) |
| `title` | `AWS Cloud Practitioner` | |
| `issuer` | `Amazon Web Services` | |
| `issued_on` | `2026-03-01` | optional; shown as "Mar 2026" |
| `image_url` | the URL from step 3 | |
| `credential_url` | `https://...` | optional; shows a "View credential" button |
| `sort_order` | `10` | lower = further left |
| `is_published` | `true` | |

Leave `created_at` empty (it fills itself).

## 3. Add a project

Table Editor → **`projects`** → **Insert row**:

| column | example | notes |
|---|---|---|
| `id` | `piter-dashboard` | unique, lowercase, no spaces; never change it later |
| `name` | `Piter Dashboard` | |
| `stack` | `{Next.js,Supabase}` | Postgres array syntax: curly braces, comma separated |
| `readme` | one or two sentences | |
| `domain` | `https://...` | optional; a live link. **No domain → the card shows "View case study"** |
| `repo` | `https://github.com/...` | optional |
| `demo_video` | `https://youtu.be/...` | optional |
| `images` | `{https://.../projects/a.webp}` | optional; upload to the **`projects`** bucket first and copy the public URLs |
| `case_problem`, `case_solution`, `case_result` | short paragraphs | optional, but fill them in for projects without a domain |
| `sort_order` | `30` | lower = further left |
| `is_published` | `true` | |

Likes work for a new project or certificate as soon as the row exists; there is no
whitelist to update any more.

## 4. Hide an item

Set `is_published` to `false`. It disappears from the site within about a minute and can
no longer be liked. Its likes are kept, so setting it back to `true` restores everything.
Prefer this over deleting rows.

## 5. Change the order

Edit `sort_order`: items are shown from the lowest number to the highest (ties are sorted
by `created_at`). Leaving gaps (10, 20, 30, ...) makes it easy to slot an item in between.

---

## Troubleshooting

- **A new item does not show up:** wait a minute and reload. Check `is_published = true`.
  For projects, the site falls back to the static list if the `projects` table is empty.
- **The certificate image is broken:** make sure the bucket is public and that the URL contains `/object/public/`.
- **Liking fails with "invalid project/certificate":** the id is missing in the table or `is_published` is `false`.
- **Undo the migration:** run `supabase/backup/20261214_functions_before.sql` to restore the old functions.
  The new tables can stay; they do not affect the old functions.
