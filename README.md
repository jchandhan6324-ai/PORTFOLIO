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

The form posts directly to the Google Apps Script URL configured in `js/main.js`. Keep that URL in sync with the form's `action` in `index.html`. The browser uses a URL-encoded `no-cors` request to avoid a preflight; this means the browser cannot read the Apps Script JSON response or confirm server-side delivery.

To configure the Apps Script backend, copy `apps-script/Code.gs` into your Apps Script project, replace `CONTACT_SPREADSHEET_ID`, and deploy it as a web app that executes as you and is accessible to the intended users. Authorize access to Sheets and MailApp.