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

The form submits to the same-origin Vercel function at `/api/contact`, which forwards it to the Google Apps Script web app and returns readable JSON status. The page reports success only when the script confirms sheet logging and MailApp accepts the email notification request.

The Apps Script URL is configured in `api/contact.js`. Copy `apps-script/Code.gs` into a spreadsheet-bound Apps Script project, deploy it as a web app that executes as you and is accessible to the intended users, and authorize access to Sheets and MailApp. Update the URL in `api/contact.js` if you redeploy the Apps Script web app.

Deploy this repository to Vercel to run `/api/contact`; Live Server does not run Vercel functions.

The direct request uses `no-cors` to avoid a preflight. The browser cannot read the Apps Script JSON response, so the page can report that the request was sent but cannot confirm sheet or email processing.