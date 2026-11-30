# What to Watch Tonight — Class Watchlist

A shared recommendation site built by the group with GitLab CI/CD (Lab 5).
Every member adds **one JSON file per recommendation** in `entries/`. The pipeline checks
each file, and merging into `main` publishes the site on GitLab Pages.

Live site: https://media-recs-7e06ca.gitlab.io

## How to add a recommendation

```powershell
git clone https://gitlab.com/semiermeriem/media-recs.git
cd media-recs
git checkout -b feature/add-your-name
# copy entries/template.json to entries/your-title.json and fill it in
git add entries/your-title.json
git commit -m "add <title> recommendation"
git push -u origin feature/add-your-name
```

Then open a Merge Request into `main`. Direct pushes to `main` are blocked.

## Rules checked by the pipeline (`validate.js`)

| Field | Allowed values |
|---|---|
| `title`, `review`, `recommendedBy` | required, not empty |
| `type` | Movie, TVSeries, Anime, Novel, Webtoon |
| `status` | Ongoing, Completed, Upcoming |
| `region` | South Korea, China, United States, Thailand, Philippines, Japan, Hong Kong, Taiwan, Other |
| `language` | English, Indonesian, Malay, Thai, Arabic, French, Other |
| `rating` | number from 0 to 10 (`null` only when status is Upcoming) |
| `year` | whole number between 1900 and 2100 |
| `review` | at most 2000 characters |
| `link` | optional, must start with `http://` or `https://` |

The same title and type cannot be added twice.

## Pipeline (`.gitlab-ci.yml`)

1. **test / `validate-entries`** runs on every branch: `npm test` runs `validate.js`,
   which stops the pipeline with a red ❌ if a file is wrong, and writes `entries/list.json`.
2. **deploy / `pages`** runs only on `main`: copies the site into `public/`, which GitLab Pages serves.

The jobs run on the group's own **GitLab Runner** (Windows, shell executor with PowerShell),
so the `image:` line is ignored and the deploy step uses `Copy-Item`.
The runner must be running for pipelines to start.
