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

The form submits to the Vercel serverless endpoint at `/api/contact`. Deploy this repository to Vercel and set the `GAS_WEB_APP_URL` environment variable to the deployed Google Apps Script `/exec` URL. The API route forwards the form submission and returns a readable JSON result to the page.

To configure the Apps Script backend, copy `apps-script/Code.gs` into your Apps Script project, replace `CONTACT_SPREADSHEET_ID`, and deploy it as a web app that executes as you and is accessible to the intended users. Authorize access to Sheets and MailApp. Then set `GAS_WEB_APP_URL` in Vercel and redeploy.

Apps Script `ContentService` cannot add custom CORS response headers. The Vercel API route handles CORS (including `OPTIONS`) and makes the server-to-server request to Apps Script, so the browser can read the JSON response.

Use `vercel dev` rather than Live Server to test the form locally; Live Server does not run Vercel API routes.