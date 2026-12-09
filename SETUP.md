# NMA Library: setup guide

This folder is a complete website. Readers sign in with their Academy Microsoft account and see one OneDrive folder as a bookshelf: each subfolder is a shelf, and each PDF is a book that opens with real page turns. Only you add, move or remove books, by changing the folder in OneDrive.

Setup takes about 20 minutes, in four steps. **For GitHub hosting, follow [GITHUB-PAGES.md](GITHUB-PAGES.md)**, which covers steps 2 to 4 in detail.

## 1. Organise the folder in OneDrive

1. In your OneDrive, make one folder for the library, for example `NMA Library`.
2. Inside it, make one folder per shelf, for example `English Language`, `Engineering`, `Deck`. The folder names are the shelf names.
3. Put the PDFs in those folders. The file name (without `.pdf`) is the book title. PDFs placed directly in the main folder go on a shelf called "General".
4. Covers come from the first page of each PDF automatically.

## 2. Register the app in Microsoft Entra (free)

You need permission to register apps. If you don't have it, send this section to your IT team.

1. Go to https://entra.microsoft.com, then **Applications > App registrations > New registration**.
2. Name: `NMA Library`. Supported account types: **Accounts in this organizational directory only**.
3. Redirect URI: choose **Single-page application (SPA)** and enter the address where the site will live (step 3), for example `https://nma-library.github.io/library/`. Keep the trailing slash. You can add more addresses later under **Authentication**.
4. Select **Register**. Copy the **Application (client) ID** and the **Directory (tenant) ID** from the Overview page.
5. Open **API permissions > Add a permission > Microsoft Graph > Delegated permissions**, and add `User.Read` and `Files.Read.All`.
6. If your organisation requires it, an admin selects **Grant admin consent**. Otherwise, each person approves the first time they sign in.

The site only reads files. It never changes or deletes anything in OneDrive.

## 3. Put the site online

Any static web host works. Two easy options:

- **GitHub Pages (free):** create a repository, upload everything in this folder, then go to **Settings > Pages**, choose the main branch, and save. The address looks like `https://<name>.github.io/<repo>/`.
- **Azure Static Web Apps (free tier, stays inside Microsoft):** create a Static Web App in the Azure portal and upload this folder.

Then open `config.js` and fill in:

```js
clientId: "the Application (client) ID",
tenant:   "the Directory (tenant) ID",
```

Make sure the site address exactly matches the Redirect URI from step 2.

## 4. Choose the folder and share it

1. Open the site, sign in, and select **Choose folder**. Pick your library folder from "My files".
2. A **Share your library** link appears. Copy it.
3. In OneDrive, share the library folder with the teams or people who should read it, with **Can view** access. A Microsoft 365 group or Teams team works.
4. Send them the library link. They sign in and see the shelves. Anyone the folder isn't shared with gets a message that they don't have access.

To add books later, drop PDFs into the folders in OneDrive. Readers see them after **Refresh** or the next time they open the site.

## On phones, tablets and computers

- **iPhone or iPad:** open the site in Safari, tap **Share > Add to Home Screen**. It then opens full screen like an app.
- **Android:** open it in Chrome, then use the menu and choose **Install app** or **Add to Home screen**.
- **Windows or Mac:** in Edge or Chrome, use the install icon in the address bar. The library gets its own window and Start menu entry.

## As a tab in Microsoft Teams

The `teams` folder holds a Teams app package template.

1. In `teams/manifest.json`, replace every `REPLACE-WITH-...` value with your site address and organisation name, and set `id` to a new GUID (https://guidgenerator.com).
2. Zip the three files inside `teams` (`manifest.json`, `color.png`, `outline.png`). Zip the files themselves, not the folder.
3. In Teams, go to **Apps > Manage your apps > Upload an app**. To publish it for chosen teams, your Teams admin can upload it in the Teams admin centre and assign it.

Inside Teams, sign-in opens a small Microsoft window. If your Teams setup blocks that window, tell me and I'll switch it to Teams single sign-on.

## Logo and colours

- The logo at `brand/logo-white.png` was taken from the cover of Book C2. For the sharpest result, replace it with the official logo file: a white logo on a transparent background, about 600 px wide.
- Colours are set near the top of `index.html` under "Academy theme".

## Reading progress

Each reader's place in every book, and the percentage read, are saved on their own device. A "Continue reading" shelf appears once they've started a book. A teacher view needs a shared place to store progress. That's the next step and is not set up yet.
