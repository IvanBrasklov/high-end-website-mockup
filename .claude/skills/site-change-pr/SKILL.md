---
name: site-change-pr
description: Make a visual or content change to the Iverflow Global static website in this repo (pages, sections, cards, animations, colours, copy), check it with screenshots, then ship it as a GitHub pull request with a live preview link. Use this whenever the user asks to change, redesign, animate, restyle or add anything on the site (for example "make these cards 3D", "change the pricing section", "add a new page"), or asks to open a PR or preview for site work, even if they don't say "PR" or "preview".
---

# Site change → pull request with preview link

This repo is a static site (see README.md): `src/` holds the page building blocks, `build.py` turns them into the root `.html` files, and `css/site.css` plus `js/site.js` are used as they are. The user reviews work on their phone or in a browser, not in a terminal, so every change ends with two things they can click: the pull request and a preview link of the changed page(s).

## 1. Get the repo

If `/home/user/high-end-website-mockup` isn't a git clone yet, attach the repo with `add_repo` (owner `IvanBrasklov`, repo `high-end-website-mockup`, access `push`) and clone it as that tool says. Start new work from an up-to-date `main`.

## 2. Make the change in the right place

- Markup: edit `src/` (`src/sections/*.html`, `src/header.html`, `src/footer.html`), then run `python3 build.py`. Never hand-edit the generated root `.html` files only, because the next build overwrites them. Commit both the `src/` change and the regenerated pages.
- Styles and behaviour: edit `css/site.css` and `js/site.js` directly; no build is needed.
- A section can appear on several pages (for example `work` is on `index.html` and `work.html`), so a change there shows in both places. Say which pages it affects.
- Brand colours are blue `#316AF9`, pink `#FF25A4`, orange `#FF954F` and near-black `#000E17`. Respect `prefers-reduced-motion` for any new animation, and keep links and buttons working.

## 3. Check it with screenshots

Use the bundled script (Playwright and Chromium are already installed; don't reinstall them):

```bash
node .claude/skills/site-change-pr/scripts/shot.js <page.html> "<css selector>" <output dir>
```

It writes desktop (`desktop.png`), hover (`hover.png`) and phone (`mobile.png`) screenshots of that element. Look at them, fix anything clipped, overlapping or hard to read, and re-shoot. Keep screenshots in the scratchpad, never in the repo. Send the best desktop screenshot to the user with SendUserFile.

## 4. Commit and push on a `claude/` branch

```bash
git checkout -b claude/<short-topic>
git add <changed files>
git commit -m "<what changed, in plain words>"   # add the session's attribution lines
git -c push.negotiate=true push -u origin claude/<short-topic>
```

Don't commit screenshots, scratch files or anything the user didn't ask for.

## 5. Make the preview link(s)

```bash
.claude/skills/site-change-pr/scripts/preview_links.sh <page.html> [more pages...]
```

This prints two links per page, both pinned to the pushed commit:

- **Cloudflare (main link):** `https://iverflow-preview.iverny26.workers.dev/<commit>/<page.html>`. This is the `iverflow-preview` Worker on the user's Cloudflare account. It reads the files for that commit from GitHub and serves them as a real website, with CSS, JS and images. With no commit in the path it shows `main`. Nothing needs deploying per PR, because the Worker fetches any pushed commit. Don't change or delete the user's other Workers.
- **Backup:** the same page on `raw.githack.com`.

Both only work because the repo is public. Because the links are pinned to a commit, run the script again after every new push and use the new links. Previews can't send the contact form; that only works on the live site.

The sandbox may not be able to open these hosts, so the links aren't always checked from here. If neither loads for the user, give them `https://htmlpreview.github.io/?https://github.com/IvanBrasklov/high-end-website-mockup/blob/<commit>/<page.html>` instead.

## 6. Open the pull request

The `gh pr create` command doesn't work in this environment (GraphQL is blocked), so use the REST API with the body in a file:

```bash
gh api repos/IvanBrasklov/high-end-website-mockup/pulls \
  -f title='<title>' -f head='claude/<short-topic>' -f base='main' \
  -F body=@<scratchpad>/pr.md --jq .html_url
```

The PR body should contain:

```markdown
## Preview
- [<Page name>](<Cloudflare link>) ([backup](<githack link>))

## What changed
- <plain-language bullets: what a visitor will see and do differently>

<which files changed, and whether build.py was run>
```

Then the attribution lines from the session. If you push more commits to an open PR, update its Preview section with the new links (`gh api -X PATCH repos/IvanBrasklov/high-end-website-mockup/pulls/<n> -F body=@pr.md`).

## 7. Tell the user

Always end with both links, preview first, since that's what they'll tap:

- **Preview:** the Cloudflare link(s) for the changed page(s), with the githack backup
- **Pull request:** a markdown link with the full URL, for example `[IvanBrasklov/high-end-website-mockup#3](https://github.com/IvanBrasklov/high-end-website-mockup/pull/3)`

Add a short line saying nothing is live until the PR is merged and the files are uploaded to the host.
