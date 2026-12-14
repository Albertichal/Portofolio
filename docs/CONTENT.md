# Managing content (projects & certificates)

Projects (Slide 4 "Selected Work") and certificates (Slide 5 "Certificates") are loaded
from Supabase. You can add, hide and reorder them in the Supabase dashboard: no code, no
redeploy. The page is regenerated at most once every **60 seconds**, so a change shows up
on the live site in about a minute (reload the page after that).

If Supabase is unreachable or the env vars are missing, the site falls back to the static
data in `app/data/projects.ts` and `app/data/certificates.ts`, so the page is never empty.

All visitor-facing text (names, titles, descriptions) must be in **English**.

---

## 1. One-time setup: run the migration

1. Open Supabase → your project → **SQL Editor** → **New query**.
2. Paste the whole content of
   `supabase/migrations/20261214000000_content_and_item_likes.sql` and click **Run**.
3. Check the **Results/Messages** output. You should see notices such as
   `Copied N project like(s) from public.<old table>` and `Renamed get_stats(...) to get_stats_legacy`.
   If no "Copied" line appears, your old likes were not found automatically (see
   *Troubleshooting* below). Nothing is deleted either way.

The migration:

- creates the tables `projects` and `certificates` (public can only read published rows),
- seeds the two current projects (`albertichal`, `altrack`),
- creates the public storage buckets `certificates` and `projects` (public read only, max 5 MB, images only),
- moves likes to a new table `item_likes` that supports projects **and** certificates,
- keeps `register_view` as is, and keeps the old `get_stats` / `toggle_like` as `*_legacy`.

It is safe to run again (`IF NOT EXISTS`, `CREATE OR REPLACE`, `ON CONFLICT DO NOTHING`).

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
- **Old likes were not copied:** run `select pg_get_functiondef('public.toggle_like_legacy'::regproc);`
  to see which table the old function wrote to, then copy its rows by hand, for example:
  ```sql
  insert into public.item_likes (item_type, item_id, visitor_id)
  select 'project', <project column>::text, <visitor column>::text from public.<old table>
  on conflict do nothing;
  ```
