// Explanations: a small "?" beside every professional term, and a short guide at the top of each company section.
(() => {
const S=window.SS,{L,$,$$,store,AB}=S;
/* id: [labels it belongs to (Hebrew and English), short Hebrew text, short English text] */
const T=`rev|הכנסות;הכנסות, 12 חודשים;הכנסות ברבעון|Revenue;Revenue, 12 months;Quarterly revenue|כל הכסף שהחברה קיבלה ממכירות, לפני שהורידו הוצאות.|All the money the company took in from sales, before any costs.
gp|רווח גולמי|Gross profit|ההכנסות פחות העלות הישירה של המוצר או השירות.|Revenue less the direct cost of making the product or service.
op|רווח תפעולי|Operating income|מה שנשאר מהפעילות עצמה, לפני ריבית ומס.|What the business itself earns, before interest and tax.
ni|רווח נקי;רווח נקי ברבעון|Net income;Quarterly net income|מה שנשאר בסוף, אחרי כל ההוצאות, הריבית והמס.|What is left at the end, after all costs, interest and tax.
eps|רווח למניה|EPS|הרווח הנקי חלקי מספר המניות. מראה כמה רווח שייך לכל מניה.|Net income divided by the number of shares: the profit behind each share.
sh|מספר מניות;מניות (מדולל);שינוי במספר המניות;מניות|Share count;Diluted shares;Shares|מספר המניות, כולל כאלה שעוד עשויות להיווצר מאופציות. כשהוא יורד, כל מניה מקבלת חלק גדול יותר ברווח.|The number of shares, including those options may create. When it falls, each share owns more of the profit.
dps|דיבידנד למניה;דיבידנדים|Dividend per share;Dividends paid;Dividends|כסף שהחברה מחלקת לבעלי המניות מתוך הרווחים.|Cash the company pays out to shareholders.
bb|רכישה עצמית|Buybacks|החברה קונה מניות של עצמה, וכך מספר המניות יורד.|The company buys its own shares, which lowers the share count.
nm|שולי רווח נקי;שולי רווח;שולי הרווח|Net margin;Margin|כמה רווח נקי נשאר מכל דולר של הכנסה.|How much net profit is left from each dollar of revenue.
om|שולי רווח תפעולי|Operating margin|כמה רווח תפעולי נשאר מכל דולר של הכנסה.|How much operating profit is left from each dollar of revenue.
fm|שולי תזרים חופשי|Free cash flow margin;FCF margin|כמה מזומן פנוי נשאר מכל דולר של הכנסה.|How much spare cash is left from each dollar of revenue.
fcf|תזרים חופשי;תזרים חופשי היום|Free cash flow;Free cash flow today|המזומן שנשאר מהפעילות אחרי השקעות בציוד ובמבנים.|Cash left from operations after spending on equipment and sites.
cfo|תזרים מפעילות שוטפת|Operating cash flow|המזומן שנכנס בפועל מהעסק היומיומי.|The cash the day-to-day business actually brings in.
cx|השקעות הוניות|Capital expenditure|כסף שהחברה מוציאה על ציוד, מבנים ותשתיות.|Money spent on equipment, buildings and infrastructure.
da|פחת והפחתות|Depreciation and amortization|רישום הדרגתי של עלות נכסים. מוריד את הרווח, אבל לא יוצא עליו מזומן השנה.|Spreads the cost of assets over years. It lowers profit without using cash this year.
sbc|תגמול במניות|Share-based pay|שכר שמשולם במניות. לא יוצא מזומן, אבל נוספות מניות.|Pay given in shares. No cash leaves, but new shares are created.
cvr|מזומן לכל דולר רווח|Cash per dollar of profit|מעל 1 פירושו שנכנס יותר מזומן מהרווח שדווח.|Above 1 means more cash came in than the profit reported.
nd|חוב נטו|Net debt|החוב פחות המזומן שיש לחברה.|Debt less the cash the company holds.
nc|מזומן נטו|Net cash|לחברה יש יותר מזומן מחוב. זה ההפרש.|The company has more cash than debt. This is the difference.
debt|חוב|Debt|כסף שהחברה לוותה וצריכה להחזיר.|Money the company borrowed and must repay.
cash|מזומן והשקעות קצרות|Cash & short-term inv.|כסף זמין והשקעות שאפשר לממש מהר.|Available cash and investments that can be sold quickly.
de|חוב להון;חוב להון עצמי|Debt to equity|החוב לעומת הכסף של בעלי המניות. מספר גבוה פירושו יותר מינוף.|Debt against shareholders’ money. A high number means more borrowing.
le|סך ההתחייבויות להון עצמי|Total liabilities to equity|כל מה שהחברה חייבת, לא רק הלוואות, לעומת ההון העצמי.|Everything the company owes, not only loans, against equity.
roe|תשואה על ההון העצמי|Return on equity|כמה רווח החברה מייצרת מכל דולר של בעלי המניות. חוב גבוה יכול לנפח אותה.|Profit earned on each dollar of shareholders’ money. High debt can inflate it.
cr|יחס שוטף|Current ratio|הנכסים של השנה הקרובה חלקי ההתחייבויות של השנה הקרובה. מתחת ל־1 כדאי לבדוק נזילות.|Assets due within a year divided by debts due within a year. Below 1, check liquidity.
pe|מכפיל רווח;מכפיל;מכפיל רווח נוכחי|P/E;Current P/E|מחיר המניה חלקי הרווח למניה. כמה משלמים על כל דולר של רווח.|Share price divided by EPS: what you pay for each dollar of profit.
fpe|מכפיל רווח עתידי|Forward P/E|מחיר המניה חלקי הרווח הצפוי למניה בשנה הבאה.|Share price divided by the EPS expected next year.
ps|מכפיל מכירות|P/S|שווי השוק חלקי ההכנסות. שימושי כשאין עדיין רווח.|Market value divided by revenue. Useful when there is no profit yet.
pcf|מכפיל תזרים מזומנים|P/CF|שווי השוק חלקי התזרים מפעילות שוטפת.|Market value divided by operating cash flow.
pfcf|מכפיל תזרים חופשי|P/FCF|שווי השוק חלקי התזרים החופשי. כמה משלמים על כל דולר של מזומן פנוי.|Market value divided by free cash flow: what you pay for each dollar of spare cash.
pb|מכפיל הון|P/B|שווי השוק חלקי ההון העצמי. נפוץ אצל בנקים, ופחות מתאים לחברות שהנכסים שלהן הם תוכנה או מותג.|Market value divided by equity. Common for banks, less useful when the main assets are software or a brand.
ca|נכסים שוטפים|Current assets|מה שהחברה צפויה להפוך למזומן בתוך שנה: מזומן, מלאי וחובות של לקוחות.|What the company expects to turn into cash within a year: cash, stock and unpaid customer bills.
cl|התחייבויות שוטפות|Current liabilities|מה שהחברה צריכה לשלם בתוך שנה.|What the company must pay within a year.
li|סך ההתחייבויות|Total liabilities|כל מה שהחברה חייבת: הלוואות, ספקים, מסים והתחייבויות ללקוחות.|Everything the company owes: loans, suppliers, taxes and obligations to customers.
eq|הון עצמי|Equity|מה שנשאר לבעלי המניות אחרי שמורידים את כל ההתחייבויות מהנכסים.|What is left for shareholders after everything owed is taken from what is owned.
mc|שווי שוק|Market cap|מחיר המניה כפול מספר המניות: כמה עולה כל החברה.|Share price times share count: the price of the whole company.
iv|שווי פנימי למניה היום;השווי הפנימי בשנים הבאות;שווי למניה|Intrinsic value per share today;Intrinsic value over the years ahead;Value per share|הערכה של כמה המניה שווה לפי המזומן שהחברה צפויה לייצר, ולא לפי מחיר השוק.|An estimate of worth from the cash a company may produce, not from its market price.
wa|שיעור היוון|Discount rate|התשואה השנתית שאתה דורש. ככל שהיא גבוהה יותר, כסף עתידי שווה פחות היום.|The yearly return you require. The higher it is, the less future money is worth today.
tg|צמיחה סופית|Terminal growth|קצב הצמיחה שמניחים לתמיד, אחרי שנות התחזית.|The growth rate assumed forever, after the forecast years.
g3|צמיחה שנתית, 3 שנים|3-year annual growth;3-year annual rate;3-year revenue growth|קצב הצמיחה הממוצע לשנה בשלוש השנים האחרונות.|The average yearly growth rate over the last three years.
gy|צמיחה שנתית;צמיחה בשנה האחרונה;צמיחת הכנסות שנתית|Annual growth;Last fiscal year;Annual revenue growth|השינוי בהכנסות מול השנה הקודמת.|The change in revenue against the year before.
gq|צמיחה ברבעון;הכנסות ברבעון מול אשתקד;צמיחת הכנסות ברבעון;צמיחה ברבעון האחרון|Quarterly growth;Quarter vs year ago;Quarterly revenue growth;Latest quarter|השינוי בהכנסות מול אותו רבעון אשתקד.|The change in revenue against the same quarter a year earlier.
wc|הון חוזר ואחר|Working capital and other|שינויים במלאי, בלקוחות שעוד לא שילמו ובחשבונות לספקים.|Changes in stock, unpaid customer bills and money owed to suppliers.
yoy|מול אשתקד|Year on year|השוואה לאותה תקופה בשנה הקודמת.|Compared with the same period a year earlier.`.split('\n').map(l=>l.split('|'));
const MAP=new Map();T.forEach(([i,h,e,dh,de])=>{AB['?'+i]=[e.split(';')[0],dh,de,h.split(';')[0]];[...h.split(';'),...e.split(';')].forEach(x=>MAP.set(x,'?'+i))});
const SEL='.kp>div>p:first-child,.strip dt,.panel h3,.cg h3,.cg h4,.ct h4,.panel th,.page th,.st>span,.sl label>span,.tt td:first-child,.panel td:first-child,.leg span';
const mark=root=>{if(!root.querySelectorAll)return;[...(root.matches?.(SEL)?[root]:[]),...root.querySelectorAll(SEL)].forEach(e=>{if(e.querySelector('.q'))return;const t=e.textContent.trim().replace(/, (צמיחה|growth|% מההכנסות|% of revenue)$/,'').replace(/ [↑↓]$/,''),i=MAP.get(t);if(!i)return;const b=document.createElement('button');b.type='button';b.className='q';b.dataset.ab=i;b.textContent='?';b.translate=false;b.setAttribute('aria-label',L('הסבר: ','Explain: ')+t);e.append(' ',b)})};
new MutationObserver(R=>R.forEach(r=>r.addedNodes.forEach(mark))).observe($('#app'),{childList:true,subtree:true});
/* a "?" inside a slider label must not move the slider */
document.addEventListener('click',e=>{if(e.target.closest?.('.q'))e.preventDefault()},true);
const ABOUT_S={
business:['כאן מתחילים: מה החברה מוכרת, מי קונה ומאיפה מגיע הכסף. אם קשה להבין את זה, עדיף לא להמשיך למספרים.','Start here: what the company sells, who buys it and where the money comes from. If this is unclear, the numbers will not help.'],
overview:['תמונת מצב קצרה: הכנסות ורווח לפי רבעון ושנה, והמקום של החברה מול שאר הסקטור.','A quick picture: revenue and profit by quarter and year, and where the company stands in its sector.'],
charts:['היסטוריה מלאה של כל נתון חשוב. בחר שנתי או רבעוני, סכום או צמיחה, ותקופה. חפש כיוון ברור לאורך זמן ולא רבעון בודד.','The full history of each key figure. Choose annual or quarterly, amount or growth, and a period. Look for a steady direction, not a single quarter.'],
cash:['רווח הוא רישום חשבונאי, ומזומן הוא כסף שנכנס בפועל. כאן רואים אם הרווח הופך למזומן ולאן הוא הולך.','Profit is an accounting figure and cash is real money. This shows whether profit turns into cash, and where it goes.'],
metrics:['המדדים העיקריים במקום אחד: רווחיות, תזרים והחזר לבעלי המניות.','The main figures in one place: profitability, cash flow and returns to shareholders.'],
balance:['מה יש לחברה ומה היא חייבת. חברה עם הרבה חוב ומעט מזומן פגיעה יותר כשהעסק נחלש.','What the company owns and what it owes. A company with much debt and little cash is more exposed when business weakens.'],
ratios:['המכפילים אומרים כמה משלמים על כל דולר של רווח, מכירות או מזומן. שאר היחסים אומרים כמה היא מרוויחה על ההון וכמה היא חייבת. השווה אותם לחברות מאותו תחום.','Multiples tell you what you pay for each dollar of profit, sales or cash. The other ratios tell you what it earns on its equity and how much it owes. Compare them with companies in the same field.'],
estimates:['כמה הכנסות האנליסטים מצפים לראות בכל שנה, ואיך התחזיות הקודמות עמדו מול המציאות.','How much revenue analysts expect each year, and how earlier forecasts compared with what happened.'],
growth:['כמה מהר החברה גדלה, ומה הזיז את הרווח למניה: מכירות, שולי רווח או מספר המניות.','How fast the company grows, and what moved EPS: sales, margins or the share count.'],
updates:['מה החברה דיווחה לאחרונה ומתי צפוי הדוח הבא, עם קישורים למקור ולאתרי חדשות.','What the company reported lately and when the next report is expected, with links to the source and to news sites.'],
valuation:['שתי דרכים להעריך כמה המניה שווה. הראשונה לפי המזומן העתידי, השנייה לפי הרווח העתידי למניה. שנה את ההנחות וראה כמה התוצאה רגישה.','Two ways to estimate worth: from future cash, or from future earnings per share. Change the assumptions and see how sensitive the result is.'],
chart:['מחיר המניה לאורך זמן, מ־TradingView. המחיר מראה מה השוק חשב, לא כמה החברה שווה.','The share price over time, from TradingView. Price shows what the market thought, not what the company is worth.'],
peers:['השוואה לחברות מאותו ענף ובגודל דומה. מספר טוב לבדו אומר מעט בלי השוואה.','A comparison with companies in the same industry and of similar size. A good number means little on its own.'],
duel:['השוואה ישירה מול חברות שתבחר. כתוב שם, לחץ Enter, והתיבה מתרוקנת לחברה הבאה.','A direct comparison with companies you choose. Type a name, press Enter, and the box is empty again for the next one.'],
macro:['מה יקרה לרווח אם הריבית, העלויות או הביקוש ישתנו. אתה קובע את גודל הזעזוע.','What happens to profit if rates, costs or demand change. You set the size of the shock.'],
insiders:['דיווחים של מנהלים ובעלי מניות גדולים, ומשקיעים ידועים שמחזיקים במניה.','Reports by executives and large holders, and well-known investors who own the stock.'],
thesis:['כתוב למה החברה מעניינת אותך ואילו תנאים חייבים להתקיים. אחרי כל דוח חדש נזכיר לך לבדוק אם התזה עדיין נכונה.','Write why the company interests you and which conditions must hold. After each new report we remind you to check the thesis again.']};
S.ext.about=id=>{const a=ABOUT_S[id];return a?`<p class="cp-w">${L(...a)}</p>`:''};
S.TERMS=T;S.SECTIONS=ABOUT_S;
})();
