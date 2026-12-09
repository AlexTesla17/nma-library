# Optional: page-turn helper (only if test.html says "Blocked")

Microsoft may not let other websites load your PDFs directly. Books still open in the OneDrive viewer, but without the page-turn. This free helper fixes that. It takes about 10 minutes and needs no IT.

1. Go to https://dash.cloudflare.com/sign-up and make a free account (any email).
2. In the dashboard choose **Workers & Pages**, then **Create**, then **Create Worker**. Name it `nma-library`, click **Deploy**.
3. Click **Edit code**. Delete what's there, paste everything from `cloudflare-worker.js` in this repository, then **Deploy**.
4. Copy the worker's address. It looks like `https://nma-library.yourname.workers.dev`.
5. On GitHub, edit `config.js` and put that address in `proxy: ""`, e.g. `proxy: "https://nma-library.yourname.workers.dev"`. Commit.
6. Open `test.html` again and test a link. Part 2 should say **Works**.

The helper only accepts requests from your library site and only fetches from your Academy OneDrive address, so it can't be used for anything else. It only reads books whose links are already open to anyone.
