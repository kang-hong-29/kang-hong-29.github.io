# kang-hong-29.github.io

Source for [kang-hong-29.github.io](https://kang-hong-29.github.io), the personal site of Hong Kang (康宏), PhD student at McGill University and Mila.

It is a small custom Jekyll site with no theme gem: one stylesheet, one script, and content kept in YAML. The home page has two small interactions: the name decodes from noise and swaps to 康宏 when tapped, and Fig. 1 shows agents passing cache messages; tapping an agent makes it send one.

## Updating content

Almost every edit is a change to one of three files in `_data/`:

| File | What it holds |
| --- | --- |
| `_data/profile.yml` | Name, lead line, bio, links, email, CV path, education |
| `_data/news.yml` | News, newest first |
| `_data/publications.yml` | Publications grouped by year; `short` is the venue label, and `selected: true` also lists a paper on the home page |

The CV link is hidden for now: set `cv: /assets/pdf/CV_HongKang.pdf` in `_data/profile.yml` to show it, after replacing that PDF. After editing, bump `updated:` in `_config.yml`.

Quote YAML values that contain a colon or `#`.

## Layout

- `index.html`: home page (intro and Fig. 1, News, Selected papers, Education)
- `publications.html`: the full list at `/publications.html`
- `_layouts/default.html`: header and footer; `_includes/pub.html`: one publication row
- `assets/css/site.css`: all styles; colour tokens are at the top, and dark mode follows the system setting
- `assets/js/site.js`: email links, the name animation and Fig. 1
- `redirects/`: old theme URLs (`/about.html`, `/contact.html`, …) redirect to the home page

## Building locally

```bash
bundle install
bundle exec jekyll serve
```

Then open <http://127.0.0.1:4000>.

## Deployment

Pushing to `dev` runs `.github/workflows/jekyll.yml`, which builds the site and publishes `_site` to the `main` branch that GitHub Pages serves.
