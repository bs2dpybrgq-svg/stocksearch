// Public settings for sign-in. Both values are meant to be public; the database rules in supabase/migrations protect the data.
// Never put the service_role / secret key here. While these are empty the site runs without accounts.
const ACCOUNTS = { url: 'https://wsbpbmfxcisquweithyn.supabase.co', key: 'sb_publishable_QNPkwqNdR8EZjQrM0GAxWQ_lfje2SYL' };
// Affiliate links. While a value is empty nothing is shown; with a link, a marked partner line appears under the price chart.
const PARTNERS = { tradingview: '' };
// Who needs an account: 'must' for everyone, once the guided tour has ended, was left or was turned down: after leaving it in the middle the home page can be looked at, and the first press or letter opens the sign-in window, which can not be closed; 'ask' for nobody: the sign-in window opens right after the guided tour has ended, was left or was turned down, and closes with "Not now"; 'tour' for every page, right after the guided tour that a new visitor is offered has ended or was turned down; 'site' for every page except the home page and its search, after a short look around; 'company' for company pages only, after a short look; false for nobody. See README.
const SIGN_IN_FIRST = 'must';
// Used by 'site' and 'company' only. How much a visitor sees before the sign-in window: this many minutes or this many pages, whichever ends first. A company is one page, with all its sections.
const FREE_LOOK = { minutes: 3, pages: 5 };
// Reminders that a free account keeps what a guest saved (js/nudge.js): how many in one visit, how many days of rest after "Not now", after how many of those they stop for good, and after how many quiet minutes a new visit begins.
const PROMPTS = { visit: 1, wait: 7, stop: 3, rest: 30 };
