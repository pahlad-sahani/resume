
# Resume & Cover Letter Generator

A single-page, browser-based tool to build an A4 resume and a one-page cover letter with a live preview, then export either one as a PDF. Everything runs in the browser: no backend, no account, no data leaves your device.

## Features

- **Resume builder** with 9 templates: Executive, Classic, Minimal, Timeline, Bold, Sidebar, Banner, Split, Academic CV
- **Cover letter builder** with 3 layouts: Executive, Banner, Accent Bar
- **Live A4 preview** that auto-fits the screen (or switch to 100% actual size)
- **Custom sections**: add, rename, reorder or delete sections (entries, bullet list, skills, paragraph)
- **Accent colour** presets plus a custom colour picker, set separately for resume and letter
- **1-page fit check** for the cover letter
- **Sync from Resume** copies your contact details into the cover letter
- **Auto-save** to your browser's localStorage, so your work is still there after a refresh
- **Responsive**: edit/preview switcher on phones and tablets, side-by-side layout on desktop
- **PDF export** through the browser's print dialog

## Project structure

```
project/
├── index.html
├── README.md
├── package.json        (created by npm init / npm install)
└── css/
    ├── input.css       (Tailwind entry + custom styles)
    └── output.css      (generated, do not edit by hand)
```

## Setup

This project uses **Tailwind CSS v4** with the standalone CLI.

1. Install Node.js (v18 or newer is recommended).
2. Install the dependencies from the project root:
   ```bash
   npm install tailwindcss @tailwindcss/cli
   ```
3. Build the CSS:
   ```bash
   npx @tailwindcss/cli -i ./css/input.css -o ./css/output.css --minify
   ```
4. Open `index.html` in your browser. With VS Code Live Server it is served at `http://127.0.0.1:5500/index.html`.

### While developing

Rebuild automatically whenever you change `index.html` or `css/input.css`:

```bash
npx @tailwindcss/cli -i ./css/input.css -o ./css/output.css --watch
```

### Optional npm scripts

Add these to `package.json`:

```json
{
  "scripts": {
    "dev": "tailwindcss -i ./css/input.css -o ./css/output.css --watch",
    "build": "tailwindcss -i ./css/input.css -o ./css/output.css --minify"
  }
}
```

Then run `npm run dev` or `npm run build`.

## How to use

1. Click **Load Sample** to fill both documents with example content, or **Clear All** to start empty.
2. Choose a template and accent colour, then edit **Personal Details** and each section on the left.
3. Switch to the **Cover Letter** tab to write the letter. Use **Sync from Resume** to reuse your contact details.
4. Click **Download Resume PDF** (or **Save Cover Letter PDF**).

### Exporting a clean PDF

In the print dialog:

- Destination: **Save as PDF**
- Paper size: **A4**
- Margins: **None** (or Default if your browser ignores the page setting)
- Turn on **Background graphics** (needed for coloured headers, banners and the sidebar template)

Open the file directly in your browser to print. Printing may be blocked inside embedded preview frames.

## Customising

- **Styles**: edit `css/input.css`, then rebuild. The custom styles live inside `@layer components` so Tailwind utility classes can still override them.
- **Colour presets**: change the `COLORS` array in the script at the bottom of `index.html`.
- **Templates**: resume template names are listed in `R_TEMPLATES`, and each one is styled by a `.t-<name>` rule in `css/input.css`.
- **Sample data**: edit `loadResumeSample()` and `loadLetterSample()` in `index.html`.

## Troubleshooting

| Problem | Fix |
|---|---|
| Page looks unstyled or buttons and A4 sheet are missing | `css/output.css` was built without the custom CSS. Confirm `css/input.css` has the full content, rebuild, then hard-refresh with Ctrl+Shift+R. |
| `output.css` not found | Check that the build output path matches `href="css/output.css"` in `index.html`. |
| Changes to classes in the HTML are not appearing | Make sure the `@source "../index.html";` line in `css/input.css` points to the right file, and rebuild. |
| Old data keeps appearing | Data is saved in localStorage. Click **Clear All**, or clear site data in your browser. |
| Resume prints on more than one page | Shorten the content, or reduce the number of sections. Print scaling is set in `css/input.css` under `@media print`. |

## Tech stack

- HTML, vanilla JavaScript (no framework)
- Tailwind CSS v4 (CLI build)
- Google Fonts: Inter and Source Serif 4

## Privacy

All data stays in your browser's localStorage. Nothing is uploaded or sent to a server.
