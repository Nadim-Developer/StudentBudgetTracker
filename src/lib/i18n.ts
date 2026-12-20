export type Lang = "en" | "hi";

interface Entry {
  en: string;
  hi: string;
}

/** Flat dictionary. {placeholders} are filled by t(). */
const STRINGS: Record<string, Entry> = {
  appName: { en: "Student Budget Coach", hi: "स्टूडेंट बजट कोच" },
  tagline: { en: "Your pocket money, planned.", hi: "आपकी पॉकेट मनी, प्लान के साथ।" },
  subtitle: {
    en: "{money} this month · {days} days left",
    hi: "इस महीने {money} · {days} दिन बचे",
  },

  "nav.home": { en: "Home", hi: "होम" },
  "nav.expenses": { en: "Expenses", hi: "खर्च" },
  "nav.setup": { en: "Setup", hi: "सेटअप" },
  "nav.about": { en: "About", hi: "जानकारी" },

  "dash.title": { en: "Dashboard", hi: "डैशबोर्ड" },
  "dash.hint": { en: "This month at a glance", hi: "इस महीने की एक नज़र" },
  "dash.totalSpent": { en: "Total spent", hi: "कुल खर्च" },
  "dash.remaining": { en: "Remaining", hi: "बचा हुआ" },
  "dash.savings": { en: "Savings target", hi: "सेविंग लक्ष्य" },
  "dash.onTrack": { en: "On track", hi: "सही राह पर" },
  "dash.shortBy": { en: "Short by {amount}", hi: "{amount} कम है" },
  "dash.goal": { en: "Goal {amount}", hi: "लक्ष्य {amount}" },
  "dash.daysLeft": { en: "Days left", hi: "बचे दिन" },
  "dash.perDay": { en: "Spend {amount}/day", hi: "रोज़ {amount} तक खर्च" },
  "dash.pocketUsed": { en: "Pocket money used", hi: "पॉकेट मनी का उपयोग" },
  "dash.of": { en: "{spent} of {total}", hi: "{total} में से {spent}" },

  "charts.title": { en: "Spending charts", hi: "खर्च के चार्ट" },
  "charts.hint": { en: "Where your money goes", hi: "आपका पैसा कहाँ जाता है" },
  "charts.empty": {
    en: "No expenses yet. Add one above, or tap Load sample data to see the charts in action.",
    hi: "अभी कोई खर्च नहीं। ऊपर एक जोड़ें, या नमूना डेटा लोड करें ताकि चार्ट दिखें।",
  },

  "tips.title": { en: "Coach tips", hi: "कोच टिप्स" },
  "tips.hint": { en: "Based on your own numbers", hi: "आपके ही आंकड़ों से" },
  "tips.ai": { en: "Smart tips (AI)", hi: "स्मार्ट टिप्स (AI)" },
  "tips.offline": { en: "Smart tips (offline mode)", hi: "स्मार्ट टिप्स (ऑफ़लाइन मोड)" },
  "tips.askPlan": { en: "How can I save more this month?", hi: "इस महीने और कैसे बचाऊँ?" },

  "chat.title": { en: "Ask your coach", hi: "कोच से पूछें" },
  "chat.hint": { en: "Ask about your own numbers", hi: "अपने आंकड़ों के बारे में पूछें" },
  "chat.placeholder": { en: "Can I afford a Rs 500 movie this week?", hi: "क्या मैं इस हफ्ते ₹500 की मूवी ले सकता हूँ?" },
  "chat.ask": { en: "Ask", hi: "पूछें" },
  "chat.thinking": { en: "Thinking…", hi: "सोच रहा हूँ…" },

  "afford.title": { en: "Can I afford this?", hi: "क्या यह मैं खरीद सकता हूँ?" },
  "afford.hint": { en: "Check a purchase before you make it", hi: "खरीदने से पहले जाँचें" },
  "afford.amount": { en: "Price (Rs)", hi: "कीमत (₹)" },
  "afford.category": { en: "Category", hi: "श्रेणी" },
  "afford.none": { en: "No category", hi: "कोई श्रेणी नहीं" },
  "afford.check": { en: "Check", hi: "जाँचें" },
  "afford.yes": { en: "Yes", hi: "हाँ" },
  "afford.careful": { en: "Careful", hi: "सोच-समझ कर" },
  "afford.no": { en: "No", hi: "नहीं" },
  "afford.leftAfter": { en: "Left after buying: {amount}", hi: "खरीदने के बाद बचेगा: {amount}" },
  "afford.savingsImpact": { en: "Savings target shortfall: {amount}", hi: "सेविंग लक्ष्य से कमी: {amount}" },

  "sms.title": { en: "Paste bank/UPI SMS", hi: "बैंक/UPI SMS चिपकाएँ" },
  "sms.hint": {
    en: "We read the amount, merchant and date. The message itself is never saved.",
    hi: "हम राशि, दुकान और तारीख़ पढ़ते हैं। संदेश कभी सहेजा नहीं जाता।",
  },
  "sms.placeholder": {
    en: "Paste an SMS like: Rs 250.00 debited ... to SWIGGY",
    hi: "SMS चिपकाएँ जैसे: Rs 250.00 debited ... to SWIGGY",
  },
  "sms.parse": { en: "Read SMS", hi: "SMS पढ़ें" },
  "sms.amount": { en: "Amount", hi: "राशि" },
  "sms.merchant": { en: "Merchant", hi: "दुकान" },
  "sms.date": { en: "Date", hi: "तारीख़" },
  "sms.category": { en: "Suggested category", hi: "सुझाई श्रेणी" },
  "sms.confirm": { en: "Add this expense", hi: "यह खर्च जोड़ें" },
  "sms.error": {
    en: "Could not read an amount from that message. Check it and try again.",
    hi: "इस संदेश से राशि नहीं पढ़ी जा सकी। जाँच कर फिर कोशिश करें।",
  },
  "sms.samples": { en: "Try a sample SMS", hi: "नमूना SMS आज़माएँ" },

  "streaks.title": { en: "Streak and badges", hi: "स्ट्रीक और बैज" },
  "streaks.hint": { en: "Days under your safe-to-spend", hi: "सुरक्षित खर्च से कम वाले दिन" },
  "streaks.count": { en: "{days}-day streak", hi: "{days} दिन की स्ट्रीक" },
  "streaks.dailySafe": { en: "Safe to spend per day: {amount}", hi: "रोज़ सुरक्षित खर्च: {amount}" },
  "streaks.earned": { en: "Earned", hi: "मिला" },
  "streaks.locked": { en: "Locked", hi: "बाकी" },

  "form.addExpense": { en: "Add expense", hi: "खर्च जोड़ें" },
  "form.amount": { en: "Amount (Rs)", hi: "राशि (₹)" },
  "form.category": { en: "Category", hi: "श्रेणी" },
  "form.note": { en: "Note", hi: "टिप्पणी" },
  "form.optional": { en: "(optional)", hi: "(वैकल्पिक)" },
  "form.date": { en: "Date", hi: "तारीख़" },
  "form.save": { en: "Add expense", hi: "खर्च जोड़ें" },
  "form.amountError": { en: "Enter an amount greater than 0.", hi: "0 से बड़ी राशि डालें।" },
  "form.dateError": { en: "Pick a valid date.", hi: "सही तारीख़ चुनें।" },

  "list.title": { en: "Expenses", hi: "खर्च" },
  "list.logged": { en: "{count} logged", hi: "{count} दर्ज" },
  "list.empty": {
    en: "No expenses yet. Add your first one above, or load sample data from Home.",
    hi: "अभी कोई खर्च नहीं। ऊपर पहला खर्च जोड़ें, या होम से नमूना डेटा लोड करें।",
  },
  "list.delete": { en: "Delete {category} expense of {amount}", hi: "{category} का {amount} खर्च हटाएँ" },

  "setup.title": { en: "Setup", hi: "सेटअप" },
  "setup.hint": { en: "Saved on this device only. No account needed.", hi: "सिर्फ़ इस डिवाइस पर सहेजा जाता है। कोई खाता नहीं चाहिए।" },
  "setup.pocket": { en: "Monthly pocket money (Rs)", hi: "मासिक पॉकेट मनी (₹)" },
  "setup.target": { en: "Savings target (Rs)", hi: "सेविंग लक्ष्य (₹)" },
  "setup.limits": { en: "Spending limit per category", hi: "हर श्रेणी की खर्च सीमा" },
  "setup.limitsHint": { en: "Optional. Leave blank for no limit.", hi: "वैकल्पिक। खाली छोड़ें तो कोई सीमा नहीं।" },
  "setup.weekly": { en: "Weekly limit per category", hi: "हर श्रेणी की साप्ताहिक सीमा" },
  "setup.weeklyHint": { en: "Optional. Reminds you in-app at 80%.", hi: "वैकल्पिक। 80% पर ऐप में याद दिलाएगा।" },
  "setup.spent": { en: "spent {amount}", hi: "खर्च {amount}" },
  "setup.noLimit": { en: "No limit", hi: "कोई सीमा नहीं" },
  "setup.data": { en: "Data", hi: "डेटा" },
  "setup.loadSample": { en: "Load sample data (15 expenses)", hi: "नमूना डेटा लोड करें (15 खर्च)" },
  "setup.exportCsv": { en: "Export expenses as CSV", hi: "खर्च CSV में निकालें" },
  "setup.importCsv": { en: "Import expenses from CSV", hi: "CSV से खर्च लाएँ" },
  "setup.reset": { en: "Reset all data", hi: "सारा डेटा मिटाएँ" },
  "setup.resetConfirm": { en: "Delete all expenses and settings?", hi: "सारे खर्च और सेटिंग्स मिटाएँ?" },
  "setup.resetWarning": { en: "This cannot be undone.", hi: "इसे वापस नहीं किया जा सकता।" },
  "setup.resetYes": { en: "Yes, reset everything", hi: "हाँ, सब मिटाएँ" },
  "setup.cancel": { en: "Cancel", hi: "रद्द करें" },
  "setup.storageWarning": {
    en: "Your browser is blocking storage, so changes will disappear when you close this page.",
    hi: "ब्राउज़र स्टोरेज रोक रहा है, इसलिए पेज बंद करने पर बदलाव चले जाएंगे।",
  },

  "prefs.title": { en: "Display", hi: "दिखावट" },
  "prefs.language": { en: "Language", hi: "भाषा" },
  "prefs.largeText": { en: "Large text", hi: "बड़ा टेक्स्ट" },
  "prefs.highContrast": { en: "High contrast", hi: "उच्च कंट्रास्ट" },
  "prefs.on": { en: "On", hi: "चालू" },
  "prefs.off": { en: "Off", hi: "बंद" },

  "empty.title": { en: "Nothing here yet", hi: "अभी कुछ नहीं" },
  "empty.hint": {
    en: "Set your pocket money, add an expense, or load sample data to explore instantly.",
    hi: "पॉकेट मनी सेट करें, खर्च जोड़ें, या तुरंत देखने के लिए नमूना डेटा लोड करें।",
  },
  "empty.setup": { en: "Set my pocket money", hi: "मेरी पॉकेट मनी सेट करें" },
  "empty.sample": { en: "Load sample data", hi: "नमूना डेटा लोड करें" },

  "toast.expenseAdded": { en: "Expense added", hi: "खर्च जोड़ा गया" },
  "toast.expenseDeleted": { en: "Expense deleted", hi: "खर्च हटाया गया" },
  "toast.sampleLoaded": { en: "Sample data loaded", hi: "नमूना डेटा लोड हुआ" },
  "toast.reset": { en: "All data reset", hi: "सारा डेटा मिटा" },
  "toast.smsAdded": { en: "Expense added from SMS", hi: "SMS से खर्च जोड़ा गया" },
  "toast.csvImported": { en: "Imported {count} expenses", hi: "{count} खर्च आयात हुए" },
  "toast.csvErrors": { en: "{count} rows skipped", hi: "{count} पंक्तियाँ छोड़ी गईं" },

  "plan.title": { en: "Your saving plan", hi: "आपका बचत प्लान" },
  "plan.goal": { en: "Goal {amount} this month", hi: "इस महीने लक्ष्य {amount}" },
  "plan.already": {
    en: "You already have {safe} left over, so your {goal} goal is covered. Keep spending under your daily allowance and it stays that way.",
    hi: "आपके पास पहले से {safe} बचा है, इसलिए {goal} का लक्ष्य पूरा है। रोज़ की सीमा में खर्च करते रहें।",
  },
  "plan.nothing": {
    en: "No expenses to cut yet. Log your spending first, then I can suggest exact cuts.",
    hi: "काटने के लिए खर्च नहीं है। पहले खर्च दर्ज करें, फिर मैं सटीक कटौती बताऊँगा।",
  },
  "plan.needMore": {
    en: "You have {safe} safe and need {more} more. Cut like this:",
    hi: "आपके पास {safe} सुरक्षित है और {more} और चाहिए। ऐसे काटें:",
  },
  "plan.cutLine": {
    en: "Cut {category} by {cut} (keep it at {after} or less)",
    hi: "{category} में {cut} कम करें ({after} या उससे कम रखें)",
  },
  "plan.covered": { en: "Total cut {cut} → you reach {goal}.", hi: "कुल कटौती {cut} → {goal} पूरा।" },
  "plan.short": {
    en: "Total cut {cut}, still {missing} short even if you spend nothing else. Try a smaller goal.",
    hi: "कुल कटौती {cut}, कुछ और खर्च न करें तो भी {missing} कम। छोटा लक्ष्य चुनें।",
  },

  "footer.note": { en: "Demo uses made-up data. Not financial advice.", hi: "डेमो में बनाया हुआ डेटा है। यह वित्तीय सलाह नहीं है।" },

  "about.title": { en: "About", hi: "जानकारी" },
  "about.what": { en: "What this app does", hi: "यह ऐप क्या करता है" },
  "about.whatBody": {
    en: "Student Budget Coach helps Indian school and college students track pocket money, set a savings target and find where to cut spending. Everything runs in your browser.",
    hi: "स्टूडेंट बजट कोच भारतीय स्कूल और कॉलेज के छात्रों को पॉकेट मनी ट्रैक करने, बचत लक्ष्य तय करने और खर्च कम करने की जगह ढूँढने में मदद करता है। सब कुछ आपके ब्राउज़र में चलता है।",
  },
  "about.data": { en: "Data sources and honesty notes", hi: "डेटा स्रोत और स्पष्ट नोट" },
  "about.benchmarks": {
    en: "Benchmark percentages (food 35%, travel 15%, entertainment 10%, subscriptions 5%) are illustrative rules of thumb, not official data.",
    hi: "बेंचमार्क प्रतिशत (खाना 35%, यात्रा 15%, मनोरंजन 10%, सब्सक्रिप्शन 5%) उदाहरण भर हैं, आधिकारिक आंकड़े नहीं।",
  },
  "about.local": {
    en: "Expenses, settings and preferences stay in this browser's localStorage. No account, no server database.",
    hi: "खर्च, सेटिंग्स और पसंद इस ब्राउज़र के localStorage में रहते हैं। कोई खाता नहीं, कोई सर्वर डेटाबेस नहीं।",
  },
  "about.ai": {
    en: "The optional AI coach sends only aggregate totals (per-category amounts, goal, days left) and only when an API key is configured on the server. Without a key, smart tips run fully offline.",
    hi: "वैकल्पिक AI कोच सिर्फ़ कुल आंकड़े भेजता है (श्रेणीवार राशि, लक्ष्य, बचे दिन) और वह भी सिर्फ़ तब जब सर्वर पर API कुंजी हो। कुंजी के बिना स्मार्ट टिप्स पूरी तरह ऑफ़लाइन चलते हैं।",
  },
  "about.advice": { en: "This is an educational demo. It is not financial advice.", hi: "यह शैक्षिक डेमो है। यह वित्तीय सलाह नहीं है।" },

  "onboarding.title": { en: "Welcome!", hi: "स्वागत है!" },
  "onboarding.step1Title": { en: "1. Set your money", hi: "1. अपना पैसा सेट करें" },
  "onboarding.step1Body": {
    en: "Open Setup and enter your monthly pocket money and the amount you want to save.",
    hi: "सेटअप खोलें और मासिक पॉकेट मनी व बचत लक्ष्य डालें।",
  },
  "onboarding.step2Title": { en: "2. Track spending", hi: "2. खर्च दर्ज करें" },
  "onboarding.step2Body": {
    en: "Add expenses by hand or paste a bank/UPI SMS and we fill the amount, merchant and date.",
    hi: "खर्च हाथ से जोड़ें या बैंक/UPI SMS चिपकाएँ; हम राशि, दुकान और तारीख़ भर देंगे।",
  },
  "onboarding.step3Title": { en: "3. Get coached", hi: "3. कोचिंग पाएं" },
  "onboarding.step3Body": {
    en: "See your dashboard, alerts and tips, then ask “How can I save Rs 500 this month?”",
    hi: "डैशबोर्ड, अलर्ट और टिप्स देखें, फिर पूछें “इस महीने ₹500 कैसे बचाऊँ?”",
  },
  "onboarding.next": { en: "Next", hi: "आगे" },
  "onboarding.done": { en: "Start", hi: "शुरू करें" },
  "onboarding.skip": { en: "Skip", hi: "छोड़ें" },

  "weekly.title": { en: "Weekly reminder", hi: "साप्ताहिक याद" },

  "smart.title": { en: "Smart insights", hi: "स्मार्ट जानकारी" },
  "smart.hint": { en: "Forecast and habits, computed on your device", hi: "अनुमान और आदतें, आपके डिवाइस पर" },
  "smart.forecast": { en: "Month-end forecast", hi: "महीने के अंत का अनुमान" },
  "smart.projectedSpend": { en: "Projected spend: {amount}", hi: "अनुमानित खर्च: {amount}" },
  "smart.projectedSaving": { en: "Projected savings: {amount}", hi: "अनुमानित बचत: {amount}" },
  "smart.missGoal": { en: "At this pace you'll be {amount} short of your goal.", hi: "इस गति से लक्ष्य से {amount} कम होगा।" },
  "smart.meetGoal": { en: "At this pace you'll meet your savings goal.", hi: "इस गति से बचत लक्ष्य पूरा होगा।" },
  "smart.vsLastMonth": { en: "vs {month}", hi: "{month} की तुलना में" },
  "smart.noLastMonth": { en: "No spending last month to compare.", hi: "पिछले महीने खर्च नहीं था।" },
  "smart.more": { en: "{amount} more", hi: "{amount} ज़्यादा" },
  "smart.less": { en: "{amount} less", hi: "{amount} कम" },
  "smart.riser": { en: "Biggest rise: {category} +{amount}", hi: "सबसे ज़्यादा बढ़ा: {category} +{amount}" },
  "smart.report": { en: "Report card", hi: "रिपोर्ट कार्ड" },
  "smart.score": { en: "Score {score}/100 · Grade {grade}", hi: "स्कोर {score}/100 · ग्रेड {grade}" },
  "smart.heatmap": { en: "This month, day by day", hi: "इस महीने, दिन-प्रतिदिन" },
  "smart.heatLegend": { en: "Lighter = less spent that day", hi: "हल्का = उस दिन कम खर्च" },
  "smart.quickAdd": { en: "Quick add", hi: "तुरंत जोड़ें" },

  "search.expenses": { en: "Search expenses", hi: "खर्च खोजें" },
  "search.placeholder": { en: "Search by note or category", hi: "टिप्पणी या श्रेणी से खोजें" },
  "search.filter": { en: "Filter by category", hi: "श्रेणी से छाँटें" },
  "search.all": { en: "All categories", hi: "सभी श्रेणियाँ" },
  "search.none": { en: "No expenses match your search.", hi: "आपकी खोज से कोई खर्च नहीं मिला।" },
  "search.edit": { en: "Edit {category} expense of {amount}", hi: "{category} का {amount} खर्च बदलें" },
  "search.editing": { en: "Editing expense", hi: "खर्च बदल रहे हैं" },
  "search.update": { en: "Update expense", hi: "खर्च अपडेट करें" },
  "search.cancel": { en: "Cancel edit", hi: "बदलाव रद्द करें" },
  "search.undo": { en: "Undo", hi: "वापस लाएँ" },
  "toast.updated": { en: "Expense updated", hi: "खर्च अपडेट हुआ" },

  "goals.title": { en: "Savings goals", hi: "बचत लक्ष्य" },
  "goals.hint": { en: "Big things, one deposit at a time", hi: "बड़ी चीज़ें, एक-एक जमा से" },
  "goals.name": { en: "Goal name", hi: "लक्ष्य का नाम" },
  "goals.target": { en: "Target (Rs)", hi: "लक्ष्य (₹)" },
  "goals.add": { en: "Add goal", hi: "लक्ष्य जोड़ें" },
  "goals.addMoney": { en: "Add money", hi: "पैसे जोड़ें" },
  "goals.delete": { en: "Delete goal {name}", hi: "{name} लक्ष्य हटाएँ" },
  "goals.months": { en: "~{months} months at your current saving target", hi: "मौजूदा बचत लक्ष्य पर ~{months} महीने" },
  "goals.reached": { en: "Reached!", hi: "पूरा!" },
  "goals.empty": { en: "No goals yet. Add one, e.g. new earphones for Rs 1,500.", hi: "अभी कोई लक्ष्य नहीं। जोड़ें, जैसे ₹1,500 के नए ईयरफ़ोन।" },
  "goals.left": { en: "{amount} to go", hi: "{amount} बाकी" },

  "whatif.title": { en: "What if I spend more?", hi: "और खर्च करूँ तो?" },
  "whatif.hint": { en: "Try a number before you actually spend it", hi: "खर्च करने से पहले आज़माएँ" },
  "whatif.extra": { en: "Extra spend (Rs)", hi: "अतिरिक्त खर्च (₹)" },
  "whatif.safe": { en: "You can spend {amount} extra and still hit your goal.", hi: "आप {amount} और खर्च कर सकते हैं और लक्ष्य पूरा रहेगा।" },
  "whatif.leftAfter": { en: "Left after: {amount}", hi: "बाद में बचेगा: {amount}" },
  "whatif.shortfall": { en: "Savings shortfall: {amount}", hi: "बचत में कमी: {amount}" },

  "audit.title": { en: "Subscription audit", hi: "सब्सक्रिप्शन जाँच" },
  "audit.hint": { en: "Repeats found across months", hi: "कई महीनों में दोहराए गए खर्च" },
  "audit.yearly": { en: "About {amount} per year", hi: "सालाना लगभग {amount}" },
  "audit.times": { en: "{count} times · avg {amount}", hi: "{count} बार · औसत {amount}" },
  "audit.empty": { en: "No repeating spends yet. Log a few months and they'll show up here.", hi: "अभी कोई दोहराया खर्च नहीं। कुछ महीने दर्ज करें तो यहाँ दिखेगा।" },

  "template.title": { en: "Starter budgets", hi: "शुरुआती बजट" },
  "template.hint": { en: "Apply a preset of limits", hi: "सीमा का तैयार सेट लगाएँ" },
  "template.apply": { en: "Apply", hi: "लगाएँ" },
  "template.warning": { en: "Replaces your pocket money, savings target and category limits.", hi: "यह आपकी पॉकेट मनी, बचत लक्ष्य और श्रेणी सीमाएँ बदल देगा।" },

  "backup.title": { en: "Backup & share", hi: "बैकअप और शेयर" },
  "backup.export": { en: "Download full backup (JSON)", hi: "पूरा बैकअप डाउनलोड करें (JSON)" },
  "backup.import": { en: "Restore from backup", hi: "बैकअप से वापस लाएँ" },
  "backup.share": { en: "Share this month's summary", hi: "इस महीने का सारांश शेयर करें" },
  "backup.copied": { en: "Summary copied to clipboard", hi: "सारांश कॉपी हुआ" },
  "backup.error": { en: "Could not restore that file.", hi: "वह फ़ाइल वापस नहीं लाई जा सकी।" },
  "backup.restored": { en: "Backup restored", hi: "बैकअप वापस आया" },
  "backup.shareText": {
    en: "{month} check-in: spent {spent} of {pocket}, saved {saved}, goal {goal}.",
    hi: "{month} की जानकारी: {pocket} में से {spent} खर्च, {saved} बचत, लक्ष्य {goal}।",
  },

  "prefs.dark": { en: "Dark mode", hi: "डार्क मोड" },
};

export const LANG_LABELS: Record<Lang, string> = { en: "English", hi: "हिन्दी" };

export function t(lang: Lang, key: string, vars: Record<string, string | number> = {}): string {
  const entry = STRINGS[key];
  const template = entry ? entry[lang] || entry.en : key;
  return template.replace(/\{(\w+)\}/g, (_, name: string) => String(vars[name] ?? `{${name}}`));
}

const CATEGORY_HI: Record<string, string> = {
  Food: "खाना",
  Travel: "यात्रा",
  Entertainment: "मनोरंजन",
  Subscriptions: "सब्सक्रिप्शन",
  Education: "पढ़ाई",
  Other: "अन्य",
};

export function categoryLabel(category: string, lang: Lang): string {
  return lang === "hi" ? CATEGORY_HI[category] ?? category : category;
}
