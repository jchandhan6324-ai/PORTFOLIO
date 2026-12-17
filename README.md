# Chandan J — Personal Portfolio

A responsive personal portfolio presenting Chandan J's background, education, skills, and selected web projects. The project showcase uses CSS-built illustrative previews; they are visual concepts, not screenshots of deployed applications.

## Built with

- HTML5
- CSS3
- Vanilla JavaScript
- GSAP and ScrollTrigger, loaded from a CDN

Google Fonts are also loaded externally by the page.

## Run locally

1. Open this folder in Visual Studio Code.
2. Install the **Live Server** extension if it is not already available.
3. Right-click `index.html` and select **Open with Live Server**.

You can also open `index.html` directly in a modern browser.

## Project structure

```text
.
├── api/
│   └── contact.js
├── apps-script/
│   └── Code.gs
├── index.html
├── css/
│   └── styles.css
├── js/
│   └── main.js
└── assets/
    └── images/
```

Project repository and live demo links are not included until they are available.

## Contact form deployment

The form submits JSON to `/api/contact`, which forwards it to the Google Apps Script web app and returns a readable JSON response. The Vercel function provides the browser-facing CORS headers and handles `OPTIONS`; Apps Script `ContentService` cannot set custom CORS response headers itself.

To configure the Apps Script backend, copy `apps-script/Code.gs` into your Apps Script project, replace `CONTACT_SPREADSHEET_ID`, and deploy it as a web app that executes as you and is accessible to the intended users. Authorize access to Sheets and MailApp. Keep the web app URL in `api/contact.js` up to date if you redeploy Apps Script.

Deploy this repository to Vercel to run `/api/contact`; Live Server does not run serverless functions.