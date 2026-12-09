# Folder helper: your shared folder becomes the shelves (about 10 minutes, free, no IT)

Websites can't read a OneDrive folder link on their own. Microsoft only lets a browser open it on OneDrive's own pages. This small free helper runs on Cloudflare. It opens your folder link the same way a visitor would, lists the PDFs, and passes them to the library.

What you get: every subfolder of **NMA Library** becomes a shelf, every PDF becomes a book, and you add books just by dropping PDFs into OneDrive. Books open with the page-turn.

## Set it up
1. Go to https://dash.cloudflare.com/sign-up and create a free account. Any email works.
2. Choose **Workers & Pages**, then **Create**, then **Create Worker**. Name it `nma-library` and click **Deploy**.
3. Click **Edit code**. Delete everything in the box and paste the whole of `cloudflare-worker.js` from this repository. Click **Deploy**.
4. Copy the worker's address. It looks like `https://nma-library.yourname.workers.dev`.
5. Open that address with `/check` on the end, e.g. `https://nma-library.yourname.workers.dev/check`.
   - `"ok": true` and a list of shelves means it works.
   - `"ok": false` means something failed. Copy the whole text and send it to Claude.
6. On GitHub, edit `config.js` and paste the address into `helper: ""`, for example `helper: "https://nma-library.yourname.workers.dev"`. Click **Commit changes**.
7. Reload the library. Your shelves appear.

## Good to know
- The folder link is written inside the helper (`FOLDER_LINK` at the top). If you ever make a new link, paste it there and click Deploy again.
- Turning off the folder's open link in OneDrive stops the helper straight away.
- Anyone with the folder link, or the helper's address, can read the books. That's the same as handing out the folder link.
- Single-book links in `books.js` still work alongside the folder.
