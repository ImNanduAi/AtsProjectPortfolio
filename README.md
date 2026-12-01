# ATS Project Gallery (folder-based, deploys on Vercel)

No database, no admin page, no storage service and no environment variables. Every project is a folder in
`content/projects`. Add or change a folder, push to GitHub, and Vercel rebuilds the site (about a minute).

**Stack:** Next.js 15 (static pages) · React 19 · sharp (resizes photos while building) · Node 22.

## How to add a project

Copy `content/projects/_template` (folders starting with `_` are ignored), rename it, and fill it in:

```
content/projects/
  01-smart-campus/            <- the number sets the order on the website (01 first, 02 next ...)
    project.json              <- the text (see below)
    details.md                <- optional: long details, instead of "details" in project.json
    images/
      01-cover.jpg            <- photos, shown in file-name order; the FIRST one is the cover
      02-lobby.jpg
    videos/
      demo.mp4                <- optional video files (mp4, webm, mov)
    brochure.pdf              <- optional: the PDF brochure (any file name ending in .pdf)
  02-hospital-app/
    ...
```

`project.json`:

| Field | Meaning |
|---|---|
| `name` | Project name (required) |
| `headline` | One line under the name |
| `client`, `category` | Shown in the details |
| `delivered` | Shown as the delivery date, any text, e.g. `"March 2025"` |
| `details` | The description. Use `\n\n` between paragraphs |
| `features` | List of `{ "title": "...", "description": "..." }` (a plain text string is also fine) |
| `videoLinks` | YouTube / Vimeo links, played on the page |
| `new` | `true` shows a "New" badge |

Order: the folder names sorted, so rename `03-…` to `01-…` to move a project up. The part after the number becomes
the web address (`01-smart-campus` → `/projects/smart-campus`).

## Photos, videos and size limits

- Put the original photos in `images/` (JPG, PNG, WebP, GIF). The build resizes them (1800 px and a small 640 px copy), so
  you don't need to shrink them yourself. Phone photos are fine.
- GitHub rejects files over 100 MB, and big files slow every deploy. For videos use **YouTube/Vimeo links** (`videoLinks`),
  or keep video files under about 50 MB.
- Don't put the same big files in many projects: the whole `content` folder is stored in your repo.

## Deploy on Vercel

1. Push the project to GitHub. If it is in a sub-folder of the repo (for example `project-gallery-v2`), set
   **Settings → General → Root Directory** to that folder.
2. Import the repo in Vercel. Framework: Next.js (detected). Nothing else to set. Node 22 is pinned in `package.json`.
3. Deploy. To update later: change files in `content/projects`, commit, push. Vercel redeploys by itself.

## Run on your computer
```
npm install
npm run dev
```
`npm run content` only prepares the photos and data (it also runs automatically before `dev` and `build`).

## Company site link
Set in `lib/brand.js` (`COMPANY_URL`).
