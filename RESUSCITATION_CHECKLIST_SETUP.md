# Resuscitation Checklist Setup

## Files

- `resuscitation-checklist.html`
- `resuscitation-checklist.css`
- `resuscitation-checklist.js`
- `resuscitation-apps-script-clean.gs`

## Google Sheet

Target sheet:

`https://docs.google.com/spreadsheets/d/1z8qHYP4VNwWHUoS16NZ9QW12T7HgYO3nu9VYT9bWpv0/edit`

## Apps Script Deployment

1. Open the Google Sheet.
2. Go to `Extensions` > `Apps Script`.
3. Delete old code in `Code.gs`.
4. Paste all code from `resuscitation-apps-script-clean.gs`.
5. Click Save.
6. Run `testSetup` one time and allow permission.
7. Click `Deploy` > `New deployment`.
8. Select `Web app`.
9. Set:
   - Execute as: `Me`
   - Who has access: `Anyone`
10. Copy the `/exec` URL.
11. Paste that URL into `resuscitation-checklist.js`:

```js
const GOOGLE_SCRIPT_URL = "PASTE_EXEC_URL_HERE";
```

## Access Codes

- Staff: `Maxicare`
- Admin: `539858`, `Rumaney`, `CEO`
