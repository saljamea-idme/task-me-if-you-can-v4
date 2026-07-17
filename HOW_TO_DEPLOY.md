# How to put "Task Me If You Can" online with a shared leaderboard 🕹️🏆

This guide is written super simply. Follow it top to bottom and your whole
company will share ONE high-score board.

## First, the big idea (read this once)

- Your game is a web page. Netlify shows web pages to people. ✅
- A shared leaderboard needs a little helper that **remembers scores for
  everyone**. That helper is a tiny program called a **function**, and it saves
  scores in **Netlify Blobs** (think of it as a small toy box in the cloud where
  scores are kept). 🧰
- We already built the function for you. You just need to upload everything the
  right way so Netlify turns the helper on.

**Important:** the simple "drag a folder onto Netlify" trick does **not** turn on
the helper function. To get the shared board, we use the **GitHub way** below.
It sounds fancy, but it's mostly clicking buttons. Do it once and every future
change is automatic.

---

## What's in this folder

```
netlify_deploy/
├── index.html                      ← the whole game (one file)
├── netlify.toml                    ← tells Netlify where things are
├── package.json                    ← tells Netlify to install the toy box (Blobs)
└── netlify/
    └── functions/
        └── leaderboard.mjs         ← the helper that remembers scores
```

Keep them exactly in these spots. Don't rename folders.

---

## Part 1 — Put the folder on GitHub (about 5 minutes)

GitHub is a free website that holds your files so Netlify can read them.

1. Go to **https://github.com** and sign in (make a free account if needed).
2. Click the **+** in the top-right → **New repository**.
3. Name it something like `task-me-if-you-can`. Leave everything else default.
   Click **Create repository**.
4. On the new page, click the link **"uploading an existing file"**.
5. Drag **everything inside this `netlify_deploy` folder** into the upload box —
   including the `netlify` folder. Wait for the file list to show `index.html`,
   `netlify.toml`, `package.json`, and `netlify/functions/leaderboard.mjs`.
6. Click **Commit changes** (the green button at the bottom).

That's it — your files now live on GitHub.

---

## Part 2 — Connect GitHub to Netlify (about 3 minutes)

1. Go to **https://app.netlify.com** and sign in.
2. Click **Add new site** → **Import an existing project**.
3. Click **Deploy with GitHub** (approve access if it asks).
4. Pick the `task-me-if-you-can` repository you just made.
5. It will ask about build settings. **Leave them blank/default** and click
   **Deploy**. (There's no build step — it's already built.)
6. Wait about a minute. Netlify shows a green **"Published"** and a link like
   `https://something-random-1234.netlify.app`.

Click the link — the game opens. 🎉

---

## Part 3 — Check the leaderboard actually shares

1. Play the game and lose. If your score is good enough, type your **first name**
   and **last initial**, then submit.
2. You'll see the **HIGH SCORES** board with your name on it.
3. Now open the **same link on your phone** (or ask a coworker to open it).
4. Play, get a score, and you'll see it join the *same* list everyone sees.

If names show up across different phones/computers, the shared board is working.
👏

---

## Part 4 — Making changes later (easy mode)

Because it's connected to GitHub, you never have to re-do all this. To change the
game or the board:

1. On GitHub, open the file you want to change and click the ✏️ pencil, OR upload
   a new version of `index.html` the same way you did in Part 1.
2. Click **Commit changes**.
3. Netlify notices and re-publishes in about a minute. Done.

---

## If something goes wrong (quick fixes)

- **The board is empty and never fills, even after playing:** the helper function
  probably isn't on. In Netlify, open your site → **Functions** tab. You should
  see `leaderboard`. If it's missing, make sure the `netlify` folder (with
  `functions/leaderboard.mjs` inside) really got uploaded to GitHub, then in
  Netlify click **Deploys → Trigger deploy → Deploy site**.
- **Scores save on my computer but others don't see them:** you opened the game
  as a file (the address starts with `file://`) or the function is off. Use the
  Netlify link (starts with `https://`) and check the Functions tab as above.
- **I want the score cap changed / more than 10 names:** open
  `netlify/functions/leaderboard.mjs`; the numbers `MAX_ENTRIES`, `MAX_SCORE`,
  and `MAX_NAME` at the top are the knobs. Also update `maxEntries` in the game's
  `constants.js` if you change the number of rows.

---

## Nerdy notes (safe to ignore)

- The function is exposed at `/api/leaderboard`. The game asks it for the list
  (GET) and sends new scores (POST). Netlify gives the function secret access to
  Blobs automatically — there are **no passwords or keys for you to set up**.
- There's a simple guard against silly scores (anything above 100,000 is
  rejected, and names are cleaned to letters/period/space). This stops accidents
  and casual fiddling, but a determined person could still POST a fake score,
  because the game runs in the browser. If you ever want it locked down harder,
  that needs a login or a signed token — ask and it can be added.
- If you open the single `index.html` by itself (not on Netlify), the game still
  works — it just keeps a **private** board on that one device. The shared board
  only turns on when it's running on Netlify with the function.
