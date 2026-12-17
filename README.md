# Allied Elite Financial: Agent Information Survey

A branded, single-page survey for the annual agent information update. It replaces the
Google Form *"Allied Elite Financial - 2026 Agent Information Update Request"* and adds
birthday, anniversary, spouse/partner and children questions. Every response is saved
as a row in a Google Sheet, which serves as the agent database.

```
index.html             the survey page
assets/css/styles.css  branding and layout (colors from the logo gradient)
assets/js/config.js    the one setting: where responses are sent
assets/js/app.js       validation, conditional questions, submission
assets/img/            logo (white wordmark) and favicon mark
apps-script/Code.gs    Google Apps Script that writes responses to the Sheet
```

## Questions

| Section | Questions |
| --- | --- |
| 1. About you | First name\*, last name\*, main phone\*, secondary phone, primary email\* |
| 2. Home address | Street\*, city\*, state\*, ZIP\* |
| 3. Business address | "Same as home" shortcut, street\*, city\*, state\*, ZIP\*, assistant/receptionist name |
| 4. Milestones & family | Birthday\* (month and day; year optional), marital status\* (Married / Domestic Partner / Single), spouse or partner name\*, spouse or partner birthday, anniversary, children yes/no\*, each child's name and birthday, other family notes |
| 5. Interests & favorites | Special interests, sports teams, favorite restaurant, type of music, cigar, wine, beer, cocktail, dessert, coffee, travel destination, food preferences (all optional) |
| 6. Event gear & updates | Shirt size\* (XS–XXXL), any other updates |

\* required. Spouse/partner and children fields only appear when they apply.

## Connect it to the agent database (one time, about 5 minutes)

1. **Create the Sheet.** In Google Drive, create a new Google Sheet, for example
   *"AEF Agent Directory"*. Use an account the company owns, since that account owns the data.
2. **Add the script.** In the Sheet, open **Extensions → Apps Script**. Delete what's there,
   paste in the contents of `apps-script/Code.gs`, and save.
   - Optional: set `NOTIFY_EMAIL` to get an email for every new response.
3. **Deploy it.** Click **Deploy → New deployment**, choose type **Web app**, and set
   - *Execute as:* **Me**
   - *Who has access:* **Anyone**

   Click **Deploy**, approve the permissions, and copy the **Web app URL**
   (it ends in `/exec`).
4. **Point the page at it.** Paste that URL into `assets/js/config.js`:

   ```js
   window.AEF_CONFIG = { SUBMIT_URL: "https://script.google.com/macros/s/XXXX/exec" };
   ```

5. **Test.** Submit the form once. A new **Agent Directory** tab appears in the Sheet with
   headers and your row.

If you later edit `Code.gs`, use **Deploy → Manage deployments → Edit → New version**
so the same URL keeps working.

Until `SUBMIT_URL` is set the page runs in preview mode: everything works except saving,
and submitting shows a notice.

## Hosting

The site is plain static files with no build step. Any static host works:

- **GitHub Pages:** repository **Settings → Pages → Deploy from branch**, choose the branch and `/ (root)`.
- **Netlify (current host):** connected to this GitHub repo. `netlify.toml` tells it there is no build step and to publish the repo root. Set the site's production branch (Site configuration → Build & deploy → Branches) to the branch that holds these files.
- **Existing website:** upload the files to a folder such as `alliedelitefinancial.com/agent-update/`.

To try it locally: `python3 -m http.server 8000`, then open http://localhost:8000.

## Notes

- The page is marked `noindex` so search engines don't list it.
- A hidden honeypot field filters out most spam bots.
- Birthdays are stored as `YYYY-MM-DD`, or `MM-DD` if no year is given, with separate
  month and day columns so you can sort the Sheet by upcoming birthdays.
