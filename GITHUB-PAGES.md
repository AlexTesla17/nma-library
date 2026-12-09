# Hosting the NMA Library on GitHub Pages

This takes about 15 minutes. You need a free GitHub account, this folder (unzipped), and access to Microsoft Entra, or someone in IT who has it.

In the steps below, replace **`YOURNAME`** with your GitHub username. The example repository is called **`nma-library`**, so your site address will be:

```
https://YOURNAME.github.io/nma-library/
```

> Only the website goes on GitHub. Your PDFs stay in OneDrive and are never uploaded here. The site files contain no passwords or secrets: the app ID in `config.js` is meant to be public.

---

## Step 1. Create the repository

1. Sign in at https://github.com (or create a free account).
2. Click the **+** at the top right, then **New repository**.
3. Fill in:
   - **Repository name:** `nma-library`
   - **Visibility:** **Public**. Free GitHub accounts can only run Pages from public repositories. Private works on GitHub Pro, Team or Enterprise.
   - Leave **Add a README file** unticked.
4. Click **Create repository**.

## Step 2. Upload the site files

Unzip `nma-library-site.zip` on your computer first. You should see `index.html`, `config.js`, `404.html`, `manifest.webmanifest`, `sw.js`, the guides, and the folders `brand`, `icons` and `teams`.

### Option A: in the browser (easiest)

1. On the new repository page, click the link **uploading an existing file**.
2. Open the unzipped folder, select **everything inside it** (the files and the three folders), and drag them onto the GitHub page. Drag the contents, not the folder itself. Folders upload fine in Chrome or Edge.
3. Wait until every file is listed, then click **Commit changes** at the bottom.
4. Check that `index.html` appears at the top level of the repository, not inside another folder.

`.nojekyll` is a hidden file that some computers won't drag. That's fine, because the site works without it.

### Option B: with Git (if you use it)

```bash
cd path/to/unzipped/folder
git init
git add .
git commit -m "NMA Library site"
git branch -M main
git remote add origin https://github.com/YOURNAME/nma-library.git
git push -u origin main
```

## Step 3. Turn on GitHub Pages

1. In the repository, open **Settings** (top bar), then **Pages** (left menu).
2. Under **Build and deployment**:
   - **Source:** Deploy from a branch
   - **Branch:** `main`, folder `/ (root)`, then click **Save**.
3. Wait 1 to 2 minutes, then refresh the page. A box at the top says **Your site is live at `https://YOURNAME.github.io/nma-library/`**.
4. Open that address. You should see the library with the message **"One step before your library opens"**, which also shows the exact address to use in the next step. A **Copy this address** button is there too.

## Step 4. Register the app in Microsoft Entra

Do this yourself if you have permission, or send this step to IT.

1. Go to https://entra.microsoft.com, then **Applications > App registrations > New registration**.
2. **Name:** `NMA Library`
3. **Supported account types:** *Accounts in this organizational directory only*
4. **Redirect URI:** choose **Single-page application (SPA)** and paste your address, **with the slash at the end**:
   `https://YOURNAME.github.io/nma-library/`
5. Click **Register**.
6. On the **Overview** page, copy two values:
   - **Application (client) ID**
   - **Directory (tenant) ID**
7. Open **API permissions > Add a permission > Microsoft Graph > Delegated permissions**. Tick **User.Read** and **Files.Read.All**, then click **Add permissions**.
8. If your organisation requires admin approval, an admin clicks **Grant admin consent for (your organisation)**.

## Step 5. Put the IDs into config.js

1. In your GitHub repository, click `config.js`, then the **pencil icon** (Edit).
2. Paste your values between the quotes:

   ```js
   clientId: "paste the Application (client) ID here",
   tenant: "paste the Directory (tenant) ID here",
   ```

   Keep the quotes and the comma at the end of each line.
3. Click **Commit changes** (twice to confirm).
4. Wait about a minute for Pages to update, then open your site and press **Ctrl+F5** (on a Mac, **Cmd+Shift+R**) to reload it fresh.

## Step 6. Open your library

1. Click **Sign in with Microsoft** and sign in with your Academy account. The first time, Microsoft asks you to approve the app.
2. Click **Choose folder** and pick your library folder in OneDrive. Each folder inside it becomes a shelf.
3. Copy the **library link** that appears. That's the link you send to readers.
4. In OneDrive, share the library folder with your chosen teams (**Can view**). Readers open the link, sign in, and see the shelves.

---

## Changing things later

- **Books:** change them in OneDrive only. Readers click **Refresh** (in the account menu on phones).
- **Settings or logo:** edit `config.js`, or upload a new `brand/logo-white.png` with **Add file > Upload files**. Changes appear within a minute or two. Reload with Ctrl+F5.
- **New version of the site from me:** upload the new files over the old ones the same way. Don't overwrite `config.js` unless I say it changed, or you'll lose your IDs.

## Adding it to Microsoft Teams

1. Open `teams/manifest.json` (download it, or edit it on GitHub) and replace:
   - every `https://REPLACE-WITH-YOUR-SITE/` with `https://YOURNAME.github.io/nma-library/`
   - `REPLACE-WITH-YOUR-SITE-DOMAIN` with `YOURNAME.github.io`
   - `REPLACE-WITH-YOUR-ORGANISATION` with `National Maritime Academy`
   - `REPLACE-WITH-A-NEW-GUID` with a new ID from https://guidgenerator.com
2. On your computer, zip the three files `manifest.json`, `color.png` and `outline.png`. Zip the files themselves, not the `teams` folder.
3. In Teams: **Apps > Manage your apps > Upload an app > Upload a custom app**, then choose the zip. To roll it out to chosen teams, your Teams admin uploads it in the Teams admin centre instead.
4. Also add the Teams address to the Entra app: **Authentication > Single-page application > Add URI** and enter the same site address. It's already there if you did step 4.

## If something goes wrong

| What you see | What to do |
|---|---|
| GitHub shows **404** at your address | Wait 2 minutes after enabling Pages. Check that `index.html` is at the top level of the repository and that Pages uses branch `main`, folder `/ (root)`. |
| Microsoft error **AADSTS50011** (redirect URI mismatch) | The address in Entra must match the site exactly, including `https://` and the slash at the end. Copy it from the "One step before…" screen. |
| Microsoft error **AADSTS65001** or "Need admin approval" | An admin needs to click **Grant admin consent** in the app's API permissions. |
| The page is blank or stuck after editing `config.js` | There's probably a missing quote or comma. Compare with the example above. |
| "This folder is not shared with the account you signed in with" | Share the OneDrive folder with that person or team (**Can view**), then try again. |
| Changes don't show | Reload with Ctrl+F5. On a phone, close the app or tab and reopen it. |
