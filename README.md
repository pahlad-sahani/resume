# 📄 Resume & Cover Letter Generator

A modern, browser-based Resume and Cover Letter Generator that allows users to create professional A4 resumes and one-page cover letters with live previews and PDF export.

Build your resume using multiple professional templates, customize colours and sections, and download your documents as PDFs — all directly in your browser.

🌐 **Live Demo:** [Resume & Cover Letter Generator](https://pahlad-sahani.github.io/resume/)

## ✨ Features

### 📄 Resume Builder
- 9 professional resume templates:
  - Executive
  - Classic
  - Minimal
  - Timeline
  - Bold
  - Sidebar
  - Banner
  - Split
  - Academic CV
- Live A4 resume preview
- Customizable resume sections
- Add, rename, reorder, and delete sections
- Multiple section types: entries, bullet lists, skills, and paragraphs
- Custom accent colours and colour presets

### ✉️ Cover Letter Builder
- 3 professional cover letter layouts:
  - Executive
  - Banner
  - Accent Bar
- One-page fit check
- Sync contact details directly from the resume
- Separate accent colour customization
- Live cover letter preview

### 🚀 Additional Features
- PDF export using the browser's print dialog
- Auto-save using browser localStorage
- Responsive design for mobile, tablet, and desktop
- Edit and preview switcher on mobile devices
- Side-by-side editor and preview on desktop
- Load sample data and clear all options
- No backend or user account required
- Privacy-focused: data stays on your device

## 🛠️ Tech Stack

- **HTML5** – Application structure
- **CSS3** – Custom styling
- **JavaScript (Vanilla JS)** – Application logic and interactivity
- **Tailwind CSS v4** – Utility-first styling
- **Tailwind CSS CLI** – CSS compilation
- **Google Fonts** – Inter and Source Serif 4
- **Browser localStorage** – Automatic data persistence

## 📂 Project Structure

```text
Resume-Cover-Letter-Generator/
│
├── index.html
├── README.md
│
├── css/
│   ├── input.css
│   └── output.css
│
├── package.json
└── node_modules/
```

## ⚙️ Installation & Setup

### Prerequisites

- Node.js v18 or newer (recommended)
- npm
- VS Code (recommended)

### 1. Clone Repository

```bash
git clone https://github.com/pahlad-sahani/resume.git
```

### 2. Navigate to Project

```bash
cd resume
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Build Tailwind CSS

```bash
npx @tailwindcss/cli -i ./css/input.css -o ./css/output.css --minify
```

### 5. Run the Project

Open `index.html` in your browser or use VS Code Live Server.

Local development URL:

```text
http://127.0.0.1:5500/index.html
```

## 💻 Development Mode

To automatically rebuild CSS whenever you make changes:

```bash
npx @tailwindcss/cli -i ./css/input.css -o ./css/output.css --watch
```

### Optional NPM Scripts

Add these scripts to `package.json`:

```json
{
  "scripts": {
    "dev": "tailwindcss -i ./css/input.css -o ./css/output.css --watch",
    "build": "tailwindcss -i ./css/input.css -o ./css/output.css --minify"
  }
}
```

Run development mode:

```bash
npm run dev
```

Build production CSS:

```bash
npm run build
```

## 📖 How to Use

1. Open the website.
2. Click **Load Sample** to explore sample resume and cover letter content.
3. Select your preferred resume template.
4. Enter your personal details and professional information.
5. Customize sections, layouts, and accent colours.
6. Switch to the Cover Letter tab.
7. Use **Sync from Resume** to copy your contact details.
8. Preview your documents.
9. Click **Download Resume PDF** or **Save Cover Letter PDF**.

## 📥 PDF Export Settings

For the best PDF output:

- Destination: Save as PDF
- Paper Size: A4
- Margins: None
- Background Graphics: Enabled

## 🎨 Customization

You can customize the application by editing:

- **CSS:** `css/input.css`
- **Colour presets:** `COLORS` array in `index.html`
- **Resume templates:** `R_TEMPLATES` configuration
- **Sample resume:** `loadResumeSample()`
- **Sample cover letter:** `loadLetterSample()`

## 🔒 Privacy

Privacy is an important part of this project.

- No backend server required.
- No registration or login required.
- Resume and cover letter data are stored in browser localStorage.
- Personal information is not uploaded to a server by this application.

## 🌍 Deployment

This project is hosted using **GitHub Pages**.

🔗 **Live Website:** [https://pahlad-sahani.github.io/resume/](https://pahlad-sahani.github.io/resume/)

## 👨‍💻 Author

**Pahlad Kumar Sahani**

- GitHub: [@pahlad-sahani](https://github.com/pahlad-sahani)
- Portfolio: [GitHub Profile](https://github.com/pahlad-sahani)
- Live Project: [Resume & Cover Letter Generator](https://pahlad-sahani.github.io/resume/)

---

⭐ If you find this project useful, consider giving it a star!

**Made with ❤️ by Pahlad Kumar Sahani**
