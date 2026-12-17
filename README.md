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

The Apps Script URL is configured in `api/contact.js`. Copy `apps-script/Code.gs` into a script bound to the existing spreadsheet and copy the settings from `apps-script/appsscript.json` into the Apps Script project's manifest. While the intended spreadsheet is open, run `authorizeContactServices` in the Apps Script editor and approve the requested Sheets and email permissions; this records that spreadsheet's ID for web-app submissions. Deploy a new web-app version that executes as you and is accessible to the intended users. Update the URL in `api/contact.js` if you create a new deployment.

Deploy this repository to Vercel to run `/api/contact`; Live Server does not run Vercel functions.

The Apps Script `GET` response is a read-only health check. A successful form response requires both the row append and the notification email request to succeed. The frontend disables the submit button while a request is in progress to prevent duplicate clicks.