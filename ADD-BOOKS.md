# Adding books (no sign-in needed)

Each book is one PDF in your OneDrive with an open link. You list the links in `books.js`, and the library puts each book on its shelf.

## 1. Make an open link for a PDF
1. In OneDrive (in your browser), open the **NMA Library** folder and find the PDF.
2. Click the **⋯** next to it, then **Share**.
3. Click the setting that says who the link works for (it might say "People in National Maritime Academy").
4. Choose **Anyone with the link**, make sure **Can view** is selected, then **Apply**.
5. Click **Copy link**. It looks like
   `https://nationalmaritimeaacademy-my.sharepoint.com/:b:/g/personal/stuart_weir_nma_edu_sa/E....?e=....`

If **Anyone with the link** is missing or greyed out, the Academy has switched open links off, and this way of working can't be used.

Remember: anyone who has an open link can read that book, even outside the Academy.

## 2. Check the link (once is enough)
Open `https://alextesla17.github.io/nma-library/test.html`, paste the link and press **Test**. It tells you whether books will open with the page-turn, or in the OneDrive viewer.

## 3. Add it to the library
1. On GitHub, open the repository, click `books.js`, then the pencil (Edit).
2. Add one line per book between the two backticks:
   ```
   English Language | Maritime English C2 Student Book | https://nationalmaritimeaacademy-my.sharepoint.com/:b:/g/...
   Engineering | Marine Diesel Engines | https://nationalmaritimeaacademy-my.sharepoint.com/:b:/g/...
   ```
   Shelf name, then the book title, then the link, separated by `|`.
3. Click **Commit changes**. The site updates in about a minute.

You can also send the lines to Claude and it adds them for you.

Easier: set up the folder helper ([FOLDER-HELPER.md](FOLDER-HELPER.md)). After that, you just drop PDFs into the OneDrive subfolders and don't need any links.

## Covers
The first time a book opens with the page-turn, its real front cover is saved on that device. Until then, the shelf shows a navy cover with the title. To show real covers for everyone, add a fourth part with a link to a cover image: `Shelf | Title | link | cover-image-link`.
