window.FOLIO_CONFIG = {
  // "links": no sign-in. Books come from the open OneDrive links in books.js.
  mode: "links",
  // How a book opens if the page-turn reader can't load it straight from the link:
  // "embed" shows the OneDrive viewer inside the library, "tab" opens it in a new tab.
  viewer: "embed",
  // Address of your free Cloudflare helper (see FOLDER-HELPER.md), e.g. "https://nma-library.yourname.workers.dev".
  // With it, every subfolder of your shared NMA Library folder becomes a shelf automatically.
  helper: "https://nma-library-helper.stuart-weir.workers.dev",
  // Your NMA Library folder's "Anyone with the link" link. Change it here if you ever make a new one.
  folderLink: "https://nationalmaritimeaacademy-my.sharepoint.com/:f:/g/personal/stuart_weir_nma_edu_sa/IgAjOZ01I7KaSq2apcV6fLD-AQvfizOCpn8Nb9R-M5iZAhE?e=P3HB5C",

  libraryName: "NMA Library",
  headerLabel: "Library",
  logo: "brand/logo-white.png",
  looseShelfName: "General",

  // Microsoft sign-in (only used if mode is not "links"; needs admin approval at the Academy)
  clientId: "d788787d-0f32-4634-ac35-d5d1b51f6678",
  tenant: "b653a4fc-fc6e-4ac5-94bc-06a69b47c68d",
  defaultLibrary: {user: "stuart.weir@nma.edu.sa", path: "NMA Library"}
};
