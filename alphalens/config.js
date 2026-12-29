// Public settings for sign-in. Both values are meant to be public; the database rules in supabase/migrations protect the data.
// Never put the service_role / secret key here. While these are empty the site runs without accounts.
const ACCOUNTS = { url: 'https://wsbpbmfxcisquweithyn.supabase.co', key: 'sb_publishable_QNPkwqNdR8EZjQrM0GAxWQ_lfje2SYL' };
// Affiliate links. While a value is empty nothing is shown; with a link, a marked partner line appears under the price chart.
const PARTNERS = { tradingview: '' };
// Who needs an account: 'site' for every page except the home page and its search, 'company' for company pages only, false for nobody. See README.
const SIGN_IN_FIRST = 'site';
