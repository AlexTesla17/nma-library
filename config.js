// Folio Library settings. Edit this file, then upload it with the rest of the site.
window.FOLIO_CONFIG = {
  // Required: the "Application (client) ID" of the app you registered in Microsoft Entra.
  // Looks like 1a2b3c4d-1111-2222-3333-444455556666
  clientId: "d788787d-0f32-4634-ac35-d5d1b51f6678",
  // Best: your organisation's tenant ID (Entra admin centre > Overview), so only Academy
  // accounts can sign in. "organizations" allows any work or school account.
  tenant: "b653a4fc-fc6e-4ac5-94bc-06a69b47c68d",
  // Name shown on the sign-in screen and browser tab.
  libraryName: "NMA Library",
  // Text beside the logo in the top bar, and the logo file (white, on a navy bar).
  headerLabel: "Library",
  logo: "brand/logo-white.png",
  // The library folder everyone opens, so readers never have to pick one.
  // user = the folder owner's work email, path = the folder's path inside their OneDrive.
  // (Alternatives: {shareUrl: "a OneDrive sharing link"} or {driveId: "...", itemId: "..."}.)
  defaultLibrary: {user: "stuart.weir@nma.edu.sa", path: "NMA Library"},
  // Shelf name for PDFs that sit directly in the library folder (not in a subfolder).
  looseShelfName: "General"
};
