# Class Watchlist

Add one JSON file per recommendation in `entries/` (copy `entries/template.json`).
Open a Merge Request: the pipeline validates your file, and merging to `main` deploys the site to GitLab Pages.

Allowed values
- type: Movie, TVSeries, Anime, Novel, Webtoon
- status: Ongoing, Completed, Upcoming
- region: South Korea, China, United States, Thailand, Philippines, Japan, Hong Kong, Taiwan, Other
- language: English, Khmer, Indonesian, Malay, Thai, Arabic, French, Other
- rating: number 0 to 10, year: whole number, review: max 200 characters, link: optional
