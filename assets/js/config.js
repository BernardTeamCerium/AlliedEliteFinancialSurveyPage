/*
 * Responses are always saved to Netlify Forms when the page runs on Netlify
 * (Netlify dashboard → Forms → agent-information-update).
 *
 * Optional: also send each response to a Google Sheet.
 * Paste the "Web app" URL you get after deploying apps-script/Code.gs
 * (see README.md, step 2). It looks like:
 *   https://script.google.com/macros/s/AKfy.../exec
 *
 * Leave it empty to use Netlify Forms only.
 */
window.AEF_CONFIG = {
  SUBMIT_URL: ""
};
