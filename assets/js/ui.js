// ASG SmartCalc Pro: screens, navigation, theme, print and share.
// To add a calculator: add an entry to CALCULATORS and an init call at the bottom.

// ---------- Field helpers ----------
// Marks a field that holds an amount: it shows the chosen currency's symbol.
const MONEY = 'money';

const field = (label, control, { wide = false, id = '', labelId = '', forId = '' } = {}) => `
    <div class="field${wide ? ' wide' : ''}"${id ? ` id="${id}"` : ''}>
        <label${forId ? ` for="${forId}"` : ''}${labelId ? ` id="${labelId}"` : ''}>${label}</label>${control}
    </div>`;

const num = (label, id, value, { pre = '', post = '', attrs = '', wide = false, labelId = '', wrapId = '' } = {}) =>
    field(label, `
        <div class="control">
            ${pre === MONEY ? '<span class="affix" data-money></span>' : ''}
            <input type="number" inputmode="decimal" id="${id}" value="${value}" ${attrs}>
            ${post ? `<span class="affix">${post}</span>` : ''}
        </div>`, { wide, forId: id, labelId, id: wrapId });

const select = (label, id, options, { wide = false, value = '' } = {}) =>
    field(label, `
        <div class="control"><select id="${id}"${options.some(([, t]) => t.length > 16) ? ' class="long"' : ''}>${options.map(([v, t]) =>
            `<option value="${v}"${v === value ? ' selected' : ''}>${t}</option>`).join('')}</select></div>`, { wide, forId: id });

const date = (label, id, value) =>
    field(label, `<div class="control"><input type="date" id="${id}" value="${value}"></div>`, { forId: id });

const choice = (label, buttons) =>
    `<div class="field wide"><span class="label">${label}</span><div class="choice" role="group" aria-label="${label}">${buttons.map(([id, text, action], i) =>
        `<button type="button" id="${id}" onclick="${action}" aria-pressed="${i === 0}">${text}</button>`).join('')}</div></div>`;

const icon = (name) => `<svg class="icon" aria-hidden="true"><use href="#i-${name}"/></svg>`;

const split = (id, a, b) => `
    <div class="lane" aria-hidden="true"><i id="${id}"></i></div>
    <div class="lane-key"><span class="a">${a}</span><span class="b">${b}</span></div>`;

const today = () => new Date().toISOString().split('T')[0];
const SEXES = [['male', 'Male'], ['female', 'Female']];

// ---------- Calculators ----------
// rows: [label, element id] or a string for a heading inside the breakdown.
const GROUPS = {
    everyday: 'Everyday essentials',
    finance: 'Finance and tax',
    health: 'Health and lifestyle'
};

const CALCULATORS = [
    {
        id: 'unit', group: 'everyday', key: 'Units', title: 'Unit converter', icon: 'arrow-left-right',
        desc: 'Length, weight, area, volume, temperature and more.',
        words: 'length weight mass area volume temperature speed storage time pressure power metre meter feet kg pound celsius convert',
        inputs: () => `
            ${select('Measure', 'unitCategory', [['length', 'Length'], ['weight', 'Weight / mass'], ['area', 'Area'], ['volume', 'Volume / capacity'], ['temperature', 'Temperature'], ['speed', 'Speed'], ['storage', 'Digital storage'], ['time', 'Time'], ['pressure', 'Pressure'], ['power', 'Power']], { wide: true })}
            <div class="swap-row wide">
                <div class="stack">
                    ${field('From', '<div class="control"><input type="number" inputmode="decimal" id="unitFromVal" value="1"></div>', { forId: 'unitFromVal' })}
                    <div class="control"><select id="unitFromSelect" aria-label="From unit"></select></div>
                </div>
                <button type="button" class="swap" id="unitSwapBtn" aria-label="Swap units">${icon('arrow-left-right')}</button>
                <div class="stack">
                    ${field('To', '<div class="control"><input type="number" inputmode="decimal" id="unitToVal" value="1"></div>', { forId: 'unitToVal' })}
                    <div class="control"><select id="unitToSelect" aria-label="To unit"></select></div>
                </div>
            </div>`,
        label: 'Converted value', out: 'unitHeadline', note: 'unitFormula', rows: ['In every unit'], rowsId: 'unitResults'
    },
    {
        id: 'currency', group: 'everyday', key: 'Currency', title: 'Currency exchange', icon: 'banknote',
        desc: 'Convert between 23 currencies at live mid-market rates.',
        words: 'money forex fx exchange rate usd inr eur gbp dollar rupee euro pound',
        inputs: () => `
            ${num('Amount', 'currAmt', 1, { wide: true })}
            <div class="swap-row names wide">
                ${field('From', '<div class="control"><img id="currFromFlag" alt="" width="24" height="16"><select id="currFrom"></select></div>', { forId: 'currFrom' })}
                <button type="button" class="swap" id="currSwapBtn" aria-label="Swap currencies">${icon('arrow-left-right')}</button>
                ${field('To', '<div class="control"><img id="currToFlag" alt="" width="24" height="16"><select id="currTo"></select></div>', { forId: 'currTo' })}
            </div>`,
        label: 'Converted amount', out: 'currOutput', note: 'currStatus',
        rows: [['You convert', 'receiptCurrInput'], ['Into', 'receiptCurrTarget'], ['Exchange rate', 'receiptCurrRate']]
    },
    {
        id: 'discount', group: 'everyday', key: 'Discount', title: 'Discount and sale', icon: 'tag',
        desc: 'Sale price, tax and how much you save.',
        words: 'sale offer percent off price savings shopping',
        inputs: () => num('Original price', 'discPrice', 120, { pre: MONEY, wide: true }) + num('Discount', 'discPct', 25, { post: '%' }) + num('Tax rate', 'discTax', 8, { post: '%' }),
        label: 'Final price including tax', out: 'discFinalTotal',
        rows: [['Original price', 'receiptDiscOrig'], ['Discount', 'receiptDiscRate'], ['You save', 'receiptDiscSaved'], ['Price before tax', 'discFinalPreTax']]
    },
    {
        id: 'tip', group: 'everyday', key: 'Split bill', title: 'Tip and split bill', icon: 'users',
        desc: 'Add a tip and divide the bill between everyone.',
        words: 'restaurant gratuity share people dinner',
        inputs: () => num('Bill amount', 'tipBill', 150, { pre: MONEY, wide: true }) + num('Tip', 'tipCustom', 15, { post: '%' }) + num('People', 'tipPeople', 2, { attrs: 'min="1"' }),
        label: 'Each person pays', out: 'tipPerPersonText',
        rows: [['Bill', 'receiptTipBill'], ['Tip rate', 'receiptTipPct'], ['Split between', 'receiptTipPeople'], ['Tip amount', 'tipAmountText'], ['Total with tip', 'tipTotalText']]
    },
    {
        id: 'dateage', group: 'everyday', key: 'Age &amp; dates', title: 'Date and age', icon: 'calendar',
        desc: 'Exact age, or the gap between any two dates.',
        words: 'birthday days weeks between difference years old',
        inputs: () => date('Start date or birthday', 'dateStart', '2000-01-01') + date('End date', 'dateEnd', today()),
        label: 'Time between dates', out: 'dateExactAge',
        rows: [['Total days', 'dateTotalDays'], ['Total weeks', 'dateTotalWeeks']]
    },
    {
        id: 'fuel', group: 'everyday', key: 'Trip fuel', title: 'Fuel and trip splitter', icon: 'car',
        desc: 'Fuel, tolls and what each passenger owes.',
        words: 'petrol diesel gas road car mileage toll travel passenger',
        inputs: () => num('Distance', 'fuelDist', 350, { post: 'km', attrs: 'min="1"' })
            + select('Trip', 'fuelTripType', [['1', 'One way'], ['2', 'Round trip']])
            + num('Fuel economy', 'fuelEff', '15.0', { post: 'km/L', attrs: 'step="0.1" min="1"' })
            + num('Fuel price per litre', 'fuelPrice', '1.50', { pre: MONEY, attrs: 'step="0.01" min="0"' })
            + num('Tolls, parking and extras', 'fuelTolls', 10, { pre: MONEY, attrs: 'min="0"' })
            + num('Passengers', 'fuelPeople', 4, { attrs: 'min="1" max="50"' }),
        label: 'Cost per passenger', out: 'fuelPerPerson',
        rows: [['Distance', 'fuelDistText'], ['Fuel needed', 'fuelLitresText'], ['Fuel economy', 'fuelMpgText'], ['Fuel cost', 'fuelCostOnly'], ['Tolls and extras', 'fuelTollsText'], ['Total trip cost', 'fuelTotalCost']]
    },
    {
        id: 'emi', group: 'finance', key: 'Loan EMI', title: 'Loan EMI', icon: 'landmark',
        desc: 'Monthly repayment and total interest on a loan.',
        words: 'mortgage home car personal interest repayment bank borrow',
        inputs: () => choice('Loan type', [['cat-home', 'Home', "setLoanCategory('home')"], ['cat-car', 'Car', "setLoanCategory('car')"], ['cat-other', 'Personal', "setLoanCategory('other')"]])
            + num('Loan amount', 'emiAmount', 100000, { pre: MONEY, wide: true })
            + num('Interest rate', 'emiRate', 8.5, { post: '% a year', attrs: 'step="0.1"' })
            + num('Tenure', 'emiTenure', 5, { post: 'years', labelId: 'tenure-label-text' }),
        label: 'Monthly EMI', out: 'emiOutput', extra: split('emiSplit', 'Principal', 'Interest'),
        rows: [['Loan type', 'receiptEmiCat'], ['Interest rate', 'receiptEmiRate'], ['Tenure', 'receiptEmiTenure'], ['Principal', 'emiPrincipalText'], ['Total interest', 'emiInterestText'], ['Total payable', 'emiTotalText']]
    },
    {
        id: 'investment', group: 'finance', key: 'SIP growth', title: 'Investment and SIP', icon: 'trending-up',
        desc: 'Project a monthly SIP or a lump sum with compound interest.',
        words: 'mutual fund compound interest returns savings wealth lump sum',
        inputs: () => choice('Invest as', [['inv-mode-sip', 'Monthly SIP', "setInvestmentMode('sip')"], ['inv-mode-compound', 'Lump sum', "setInvestmentMode('compound')"]])
            + num('Monthly investment', 'invAmount', 5000, { pre: MONEY, wide: true, labelId: 'inv-primary-label' })
            + num('Expected return', 'invRate', 12, { post: '% a year', attrs: 'step="0.1"' })
            + num('Tenure', 'invYears', 10, { post: 'years' }),
        label: 'Total value', out: 'invTotalText', extra: split('invSplit', 'Invested', 'Returns'),
        rows: [['Method', 'receiptInvMode'], ['Monthly contribution', 'receiptInvInputVal', 'receiptInvInputTitle'], ['Return rate', 'receiptInvRate'], ['Tenure', 'receiptInvTenure'], ['Total invested', 'invPrincipalText'], ['Estimated returns', 'invReturnsText']]
    },
    {
        id: 'tax', group: 'finance', key: 'Tax', title: 'Tax', icon: 'receipt',
        desc: 'Add GST, VAT, HST or sales tax to an amount.',
        words: 'gst vat hst sales invoice',
        inputs: () => num('Amount before tax', 'taxAmount', 1000, { pre: MONEY }) + num('Tax rate', 'taxRate', 10, { post: '%', attrs: 'step="0.1"' }),
        label: 'Total including tax', out: 'taxGrossText',
        rows: [['Amount entered', 'receiptTaxBase'], ['Tax rate', 'receiptTaxRate'], ['Before tax', 'taxNetText'], ['Tax', 'taxAmountText']]
    },
    {
        id: 'salary', group: 'finance', key: 'Take-home', title: 'Salary take-home', icon: 'wallet',
        desc: 'Monthly pay after tax and deductions.',
        words: 'income pay net gross wage 401k deductions',
        inputs: () => num('Gross annual salary', 'salGross', 75000, { pre: MONEY, wide: true }) + num('Estimated tax rate', 'salTax', 22, { post: '%' }) + num('401(k) and other deductions', 'salDed', 5, { post: '%' }),
        label: 'Monthly take-home', out: 'salMonthly',
        rows: [['Gross annual', 'salGrossText'], ['Tax and deductions', 'salTaxText'], ['Net annual', 'salNetAnnual']]
    },
    {
        id: 'inflation', group: 'finance', key: 'Inflation', title: 'Inflation', icon: 'chart-line',
        desc: 'What today’s money will be worth in future.',
        words: 'purchasing power future value cost',
        inputs: () => num('Amount today', 'infAmt', 10000, { pre: MONEY, wide: true }) + num('Inflation rate', 'infRate', 3.5, { post: '% a year', attrs: 'step="0.1"' }) + num('Years from now', 'infYears', 10, { post: 'years' }),
        label: 'Future buying power', out: 'infPower',
        rows: [['Amount today', 'infAmtText'], ['Inflation rate', 'infRateText'], ['Cost of the same goods later', 'infFutureCost']]
    },
    {
        id: 'health', group: 'health', key: 'BMI', title: 'Health and fitness', icon: 'activity',
        desc: 'BMI, resting energy use and daily calories.',
        words: 'bmi bmr tdee calories weight fitness',
        inputs: () => select('Sex', 'health-gender', SEXES)
            + num('Age', 'health-age', 25, { post: 'years', attrs: 'min="10" max="110"' })
            + num('Weight', 'health-weight', 70, { post: 'kg', attrs: 'step="0.1" min="20" max="300"' })
            + num('Height', 'health-height', 175, { post: 'cm', attrs: 'min="80" max="250"' })
            + select('Activity', 'health-activity', [['1.2', 'Sedentary: desk job, little exercise'], ['1.375', 'Light: exercise 1–3 days a week'], ['1.55', 'Moderate: exercise 3–5 days a week'], ['1.725', 'Very active: hard exercise 6–7 days a week'], ['1.9', 'Extra active: intense training or physical job']], { wide: true, value: '1.55' })
            + select('Goal', 'health-goal', [['lose', 'Lose weight (500 kcal less a day)'], ['mild-lose', 'Lose fat slowly (250 kcal less a day)'], ['maintain', 'Maintain weight'], ['mild-gain', 'Gain lean muscle (250 kcal more a day)'], ['gain', 'Gain weight (500 kcal more a day)']], { wide: true, value: 'maintain' }),
        label: 'Daily calorie target', out: 'res-target-cals',
        rows: [['Profile', 'receiptHealthProfile'], ['Weight and height', 'receiptHealthInput'], ['BMI', 'res-bmi', '', 'res-bmi-badge'], ['Healthy weight range', 'receiptHealthIdealRange'], ['Resting energy (BMR)', 'res-bmr'], ['Daily energy use (TDEE)', 'res-tdee'], 'Calories by goal', ['Fat loss', 'health-loss-val'], ['Maintain', 'health-maintain-val'], ['Muscle gain', 'health-gain-val']]
    },
    {
        id: 'macros', group: 'health', key: 'Macros', title: 'Macro nutrition', icon: 'chart-pie',
        desc: 'Split daily calories into protein, carbs and fat.',
        words: 'protein carbs fat diet meal nutrition keto',
        inputs: () => num('Daily calories', 'macroCals', 2200, { post: 'kcal', attrs: 'step="50" min="800" max="6000"', wide: true })
            + select('Diet style', 'macroDiet', [['balanced', 'Balanced'], ['highprotein', 'High protein'], ['lowcarb', 'Low carb / keto'], ['bodybuilder', 'Bodybuilder'], ['endurance', 'Endurance athlete']])
            + select('Meals a day', 'macroMeals', [['3', '3 meals'], ['4', '4 meals'], ['5', '5 meals'], ['6', '6 meals']], { value: '4' }),
        label: 'Calories per meal', out: 'macroMealCals',
        extra: `<div class="lane three" aria-hidden="true"><i id="barProtein"></i><i id="barCarbs"></i><i id="barFats"></i></div>
            <div class="lane-key three"><span class="a">Protein <b id="pctProtein"></b></span><span class="b">Carbs <b id="pctCarbs"></b></span><span class="c">Fat <b id="pctFats"></b></span></div>`,
        rows: ['Each day', ['Calories', 'macroTotalCals'], ['Protein', 'macroProtein'], ['Carbs', 'macroCarbs'], ['Fat', 'macroFats'], 'Each meal', ['Meals a day', 'macroMealCountText'], ['Protein', 'macroMealProtein'], ['Carbs', 'macroMealCarbs'], ['Fat', 'macroMealFats']]
    },
    {
        id: 'idealweight', group: 'health', key: 'Ideal weight', title: 'Ideal body weight', icon: 'scale',
        desc: 'A target range from four clinical formulas.',
        words: 'devine robinson miller hamwi target',
        inputs: () => select('Sex', 'ibwGender', SEXES)
            + num('Height', 'ibwHeight', 175, { post: 'cm', attrs: 'min="100" max="250"' })
            + select('Body frame', 'ibwFrame', [['small', 'Small (10% lower)'], ['medium', 'Medium'], ['large', 'Large (10% higher)']], { wide: true, value: 'medium' }),
        label: 'Target weight range', out: 'ibwRange',
        rows: [['In pounds', 'ibwRangeLbs'], ['Healthy BMI range (18.5–24.9)', 'ibwBmiRange'], 'By formula', ['Devine (1974)', 'ibwDevine'], ['Robinson (1983)', 'ibwRobinson'], ['Miller (1983)', 'ibwMiller'], ['Hamwi (1964)', 'ibwHamwi']]
    },
    {
        id: 'water', group: 'health', key: 'Water', title: 'Daily water intake', icon: 'droplet',
        desc: 'A hydration goal from weight, exercise and climate.',
        words: 'hydration drink litres glasses',
        inputs: () => num('Body weight', 'waterWeight', 70, { post: 'kg', attrs: 'min="20" max="300"' })
            + num('Exercise', 'waterExercise', 45, { post: 'min a day', attrs: 'min="0" max="360"' })
            + select('Workout intensity', 'waterIntensity', [['0.25', 'Light: walking, yoga'], ['0.35', 'Moderate: gym, cardio'], ['0.50', 'Intense: HIIT, running']], { value: '0.35' })
            + select('Climate', 'waterClimate', [['0.0', 'Normal'], ['0.5', 'Hot or humid'], ['1.0', 'Very hot or tropical']]),
        label: 'Daily water target', out: 'waterTarget',
        rows: [['250 ml glasses', 'waterGlasses'], ['500 ml bottles', 'waterBottles'], ['From body weight', 'waterBaseline'], ['For exercise', 'waterExOffset'], ['For climate', 'waterClimateOffset'], 'Through the day', ['Morning', 'waterScheduleMorning'], ['Afternoon', 'waterScheduleAfternoon'], ['Evening', 'waterScheduleEvening']]
    },
    {
        id: 'bodyfat', group: 'health', key: 'Body fat', title: 'Body fat percentage', icon: 'percent',
        desc: 'Estimated with the US Navy tape-measure method.',
        words: 'navy waist neck hip lean mass composition',
        inputs: () => select('Sex', 'bfGender', SEXES)
            + num('Body weight', 'bfWeight', 75, { post: 'kg', attrs: 'step="0.1" min="30" max="300"' })
            + num('Height', 'bfHeight', 175, { post: 'cm', attrs: 'min="100" max="250"' })
            + num('Waist', 'bfWaist', 82, { post: 'cm', attrs: 'step="0.5" min="40" max="200"' })
            + num('Neck', 'bfNeck', 38, { post: 'cm', attrs: 'step="0.5" min="20" max="80"' })
            + num('Hip', 'bfHip', 95, { post: 'cm', attrs: 'step="0.5" min="40" max="200"', wrapId: 'bfHipContainer' }),
        label: 'Estimated body fat', out: 'bfResultPct',
        rows: [['ACE category', '', '', 'bfCategoryBadge'], ['Fat mass', 'bfFatMass'], ['Lean mass', 'bfLeanMass']]
    }
];

// ---------- Rendering ----------
function renderRow(row) {
    if (typeof row === 'string') return `</dl><h3>${row}</h3><dl>`;
    const [label, id, labelId, badgeId] = row;
    return `<div class="row"><dt${labelId ? ` id="${labelId}"` : ''}>${label}</dt><dd>${id ? `<span id="${id}"></span>` : ''}${badgeId ? `<span class="badge" id="${badgeId}"></span>` : ''}</dd></div>`;
}


const usesMoney = (c) => c.inputs().includes('data-money');

const currencyPicker = (id) => `
    <div class="currency"><label for="currency-${id}">Currency</label>
        <div class="control"><select id="currency-${id}" class="currency-select">${Object.keys(CURRENCY_SYMBOLS).map(code =>
            `<option value="${code}">${currencies.find(c => c.code === code).name.replace(' - ', ' ')}</option>`).join('')}</select></div>
    </div>`;

// Each screen reads top to bottom: the answer, what you enter, how it adds up.
function renderPanel(c) {
    const rows = `<dl>${c.rows.map(renderRow).join('')}${c.rowsId ? `</dl><dl id="${c.rowsId}">` : ''}</dl>`.replace(/<dl>\s*<\/dl>/g, '');
    return `
    <section class="calc-panel" id="panel-${c.id}" aria-labelledby="title-${c.id}" hidden>
        <div class="print-head"><strong>ASG SmartCalc Pro</strong><time></time></div>
        <div class="field-top"><div class="container">
            <div><h1 id="title-${c.id}">${c.title}</h1><p class="desc">${c.desc}</p></div>
            <div class="actions">
                <button type="button" class="btn" onclick="printCalculation()">${icon('printer')}<span>Print</span></button>
                <button type="button" class="btn" onclick="shareCalculation('${c.id}', this)">${icon('share-2')}<span aria-live="polite">Share</span></button>
            </div>
        </div></div>
        <div class="field-answer"><div class="container">
            <p class="answer-label" id="label-${c.id}">${c.label}</p>
            <output class="visually-hidden headline" id="${c.out}" aria-labelledby="label-${c.id} ${c.out}"></output>
            <div class="answer" data-mirror="${c.out}" aria-hidden="true"></div>
        </div></div>
        <div class="field-foot"><div class="container">
            ${c.note ? `<p class="note" id="${c.note}"></p>` : ''}
            ${c.extra || ''}
        </div></div>
        <div class="container work">
            <div class="inputs">
                <div class="inputs-head"><h2>Your numbers</h2>${usesMoney(c) ? currencyPicker(c.id) : ''}</div>
                <div class="fields">${c.inputs()}</div>
            </div>
            <div class="breakdown" id="print-section-${c.id}"><h2>Breakdown</h2>${rows}</div>
        </div>
    </section>`;
}

function renderNavigation() {
    const groups = Object.entries(GROUPS);
    const list = `<button type="button" class="menu-item" data-tab="dashboard" title="All calculators">${icon('layout-grid')}<span>All calculators</span></button>` + groups.map(([g, name]) =>
        `<section><h2>${name}</h2>${CALCULATORS.filter(c => c.group === g).map(c =>
            `<button type="button" class="menu-item" data-tab="${c.id}" title="${c.title}">${icon(c.icon)}<span>${c.title}</span></button>`).join('')}</section>`).join('');
    document.querySelectorAll('[data-nav]').forEach(nav => { nav.innerHTML = list; });
    document.getElementById('board').innerHTML = groups.map(([g, name]) =>
        `<section aria-labelledby="group-${g}"><h2 id="group-${g}">${name}</h2>${CALCULATORS.filter(c => c.group === g).map(c =>
            `<button type="button" class="line" data-tab="${c.id}"><span class="line-name">${c.title}<small>${c.label}</small></span><span class="line-answer" data-mirror="${c.out}"></span></button>`).join('')}</section>`).join('');
}

// Shows a result as large figures with small units: "68.7 - 72.0 kg", "INR 90.12", "26y 11m 24d".
// --w is the width in ems, which app.css uses to keep the figure on one line.
const EMS = (ch) => /\d/.test(ch) ? .6 : /[.,]/.test(ch) ? .26 : ch === ' ' ? .22 : .62;
function drawAnswer(el, text) {
    let width = 0;
    el.replaceChildren(...(text.match(/[A-Z]{1,2}[$¥]|[A-Za-z°/²³]+%?|(?:(?![A-Z]{1,2}[$¥])[^A-Za-z°/²³])+/g) || []).map(run => {
        const unit = /[A-Za-z°]/.test(run) && !/[$¥]/.test(run);
        width += unit ? run.length * .23 + .08 : [...run].reduce((w, ch) => w + EMS(ch), 0);
        const node = document.createElement(unit ? 'small' : 'span');
        node.textContent = run;
        return node;
    }));
    el.style.setProperty('--w', Math.max(1, width).toFixed(2));
}

function trackAnswers() {
    document.querySelectorAll('.headline').forEach(source => {
        const mirrors = document.querySelectorAll(`[data-mirror="${source.id}"]`);
        const update = () => mirrors.forEach(m => drawAnswer(m, source.textContent));
        new MutationObserver(update).observe(source, { childList: true, characterData: true, subtree: true });
        update();
    });
}

// ---------- Storage (blocked in some private windows) ----------
const store = {
    get(key) { try { return localStorage.getItem(key); } catch { return null; } },
    set(key, value) { try { localStorage.setItem(key, value); } catch { /* not saved */ } }
};

// ---------- Navigation ----------
window.switchTab = function (tabId, { updateUrl = true } = {}) {
    const calc = CALCULATORS.find(c => c.id === tabId);
    if (!calc) tabId = 'dashboard';
    document.querySelectorAll('.calc-panel').forEach(p => { p.hidden = p.id !== `panel-${tabId}`; });
    document.querySelectorAll('.menu-item').forEach(b => {
        if (b.dataset.tab === tabId) b.setAttribute('aria-current', 'page');
        else b.removeAttribute('aria-current');
    });
    const title = calc ? calc.title : 'ASG SmartCalc Pro';
    document.title = calc ? `${title} | ASG SmartCalc Pro` : title;
    if (updateUrl && location.hash.slice(1) !== (calc ? tabId : '')) {
        history.pushState(null, '', calc ? `#${tabId}` : location.pathname + location.search);
    }
    document.getElementById('menu').hidePopover?.();
    window.scrollTo(0, 0);
};

// Shrinks the sidebar to icons, or opens it again.
function toggleSide() {
    const icons = document.documentElement.dataset.side !== 'icons';
    if (icons) document.documentElement.dataset.side = 'icons';
    else delete document.documentElement.dataset.side;
    store.set('asg_sidebar_collapsed', icons);
    document.getElementById('sideBtn').setAttribute('aria-expanded', !icons);
}

// ---------- Theme ----------
const systemDark = window.matchMedia('(prefers-color-scheme: dark)');

window.setTheme = function (mode) {
    store.set('asg_theme', mode);
    document.documentElement.dataset.mode = mode === 'dark' || (mode === 'system' && systemDark.matches) ? 'dark' : 'light';
    document.querySelectorAll('[data-theme-option]').forEach(b => b.setAttribute('aria-pressed', b.dataset.themeOption === mode));
};

// ---------- Currency ----------
const MONEY_CALCULATIONS = () => [calculateDiscount, calculateTip, calculateFuel, calculateEmi, calculateInvestment, calculateTax, calculateSalary, calculateInflation];

function setCurrency(code, { save = true } = {}) {
    if (!CURRENCY_SYMBOLS[code]) code = 'USD';
    moneyCurrency = code;
    if (save) store.set('asg_currency', code);
    document.querySelectorAll('.currency-select').forEach(s => { s.value = code; });
    document.querySelectorAll('[data-money]').forEach(el => { el.textContent = CURRENCY_SYMBOLS[code].trim(); });
    MONEY_CALCULATIONS().forEach(calculate => calculate());
}

// First visit: the currency of the device's region, or US dollars.
function regionalCurrency() {
    if (/^Asia\/(Kolkata|Calcutta)$/.test(Intl.DateTimeFormat().resolvedOptions().timeZone)) return 'INR';
    const region = (navigator.language.split('-')[1] || '').toLowerCase();
    return currencies.find(c => c.country === region)?.code || 'USD';
}

// ---------- Display on the home screen: quick sums and search ----------
// Returns a number, or null when the text is not a complete sum.
function evaluate(text) {
    const s = text.replace(/[,\s]/g, '').replace(/[×x]/gi, '*').replace(/÷/g, '/').replace(/[−–]/g, '-');
    if (!/^[\d.+\-*/^()%]+$/.test(s) || !/\d.*[+\-*/^%]|[+\-*/^%(].*\d/.test(s)) return null;
    let i = 0;
    const fail = () => { throw new Error('incomplete'); };
    // Each step returns { v, pct } so that 200+10% adds 10% of 200.
    function atom() {
        if (s[i] === '-') { i++; const a = power(); return { v: -a.v, pct: a.pct }; }
        if (s[i] === '+') { i++; return power(); }
        let v;
        if (s[i] === '(') { i++; v = sum().v; if (s[i++] !== ')') fail(); }
        else {
            const m = /^(\d+\.?\d*|\.\d+)/.exec(s.slice(i));
            if (!m) fail();
            i += m[0].length; v = parseFloat(m[0]);
        }
        let pct = false;
        while (s[i] === '%') { i++; v /= 100; pct = true; }
        return { v, pct };
    }
    function power() {
        const a = atom();
        if (s[i] !== '^') return a;
        i++;
        return { v: Math.pow(a.v, power().v), pct: false };
    }
    function product() {
        let a = s[i] === '-' ? (i++, neg(power())) : power();
        while (s[i] === '*' || s[i] === '/') {
            const op = s[i++], b = power();
            a = { v: op === '*' ? a.v * b.v : a.v / b.v, pct: false };
        }
        return a;
    }
    function neg(a) { return { v: -a.v, pct: a.pct }; }
    function sum() {
        let a = product();
        while (s[i] === '+' || s[i] === '-') {
            const sign = s[i++] === '+' ? 1 : -1, b = product();
            a = { v: a.v + sign * (b.pct ? a.v * b.v : b.v), pct: false };
        }
        return a;
    }
    try {
        const { v } = sum();
        return i === s.length && Number.isFinite(v) ? v : null;
    } catch { return null; }
}

function initDisplay() {
    const input = document.getElementById('displayInput');
    const answer = document.getElementById('displayAnswer');
    const hint = document.getElementById('displayHint');
    const defaultHint = hint.textContent;
    const keys = [...document.querySelectorAll('.line')];
    let first = null;

    function update() {
        const text = input.value.trim().toLowerCase();
        const value = evaluate(text);
        const isSum = /^[\d.,+\-*/^()%×÷x\s−–]*$/.test(text);
        answer.textContent = value === null ? '' : `= ${parseFloat(value.toPrecision(12)).toLocaleString(undefined, { maximumFractionDigits: 8 })}`;
        input.style.setProperty('--w', Math.max(8, input.value.length));
        const matches = isSum ? CALCULATORS : CALCULATORS.filter(c => text.split(/\s+/).every(w => `${c.title} ${c.key} ${c.words} ${GROUPS[c.group]}`.toLowerCase().includes(w)));
        first = !isSum && matches.length ? matches[0] : null;
        keys.forEach(k => k.classList.toggle('dim', !matches.some(c => c.id === k.dataset.tab)));
        if (first) hint.textContent = `Press Enter to open ${first.title}.`;
        else if (!matches.length) hint.textContent = 'No calculator matches. Try “loan”, “weight” or “tax”.';
        else hint.textContent = defaultHint;
    }

    input.addEventListener('input', update);
    input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && first) { const id = first.id; input.value = ''; update(); window.switchTab(id); }
        if (e.key === 'Escape') { input.value = ''; update(); }
    });
}

// ---------- Print and share ----------
window.printCalculation = () => window.print();

window.addEventListener('beforeprint', () => {
    document.querySelectorAll('.print-head time').forEach(t => { t.textContent = new Date().toLocaleString(); });
});

// The button itself says what happened, then returns to its name.
function flash(button, message) {
    const label = button.querySelector('span');
    label.textContent = message;
    clearTimeout(button.timer);
    button.timer = setTimeout(() => { label.textContent = 'Share'; }, 3000);
}

// Draws the answer and its full breakdown as a picture, in the current theme.
async function breakdownImage(type) {
    const calc = CALCULATORS.find(c => c.id === type);
    const panel = document.getElementById(`panel-${type}`);
    const css = getComputedStyle(document.documentElement);
    const color = (name) => css.getPropertyValue(name).trim();
    const display = css.getPropertyValue('--font-display'), body = css.getPropertyValue('--font-body');
    await Promise.all([`300 40px ${display}`, `500 40px ${display}`, `400 40px ${body}`, `500 40px ${body}`].map(f => document.fonts.load(f, '₹1a')));

    const W = 1080, PAD = 72, IN = W - PAD * 2;
    const items = [...panel.querySelectorAll('.breakdown h3, .breakdown .row')];
    const note = calc.note ? document.getElementById(calc.note).textContent : '';
    const lane = [...panel.querySelectorAll('.lane i')];
    const bandHeight = 452 + (note ? 52 : 0) + (lane.length ? 116 : 0);
    const bodyHeight = items.reduce((h, el) => h + (el.matches('h3') ? 88 : 78), 0) + 156;

    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = bandHeight + bodyHeight;
    const ctx = canvas.getContext('2d');
    // Writes one line, made smaller when it would not fit. Returns its width.
    const write = (text, x, y, { size, weight = 500, family = display, fill, align = 'left', max = IN }) => {
        ctx.textAlign = align;
        ctx.fillStyle = fill;
        do { ctx.font = `${weight} ${size}px ${family}`; } while (ctx.measureText(text).width > max && --size > 16);
        ctx.fillText(text, x, y);
        return ctx.measureText(text).width;
    };

    ctx.fillStyle = color('--color-paper');
    ctx.fillRect(0, 0, W, canvas.height);
    ctx.fillStyle = color('--field');
    ctx.fillRect(0, 0, W, bandHeight);

    const ink = color('--field-ink'), ink2 = color('--field-ink-2');
    write('ASG SmartCalc Pro', PAD, 82, { size: 30, fill: ink2 });
    write(new Date().toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }), W - PAD, 82, { size: 28, weight: 400, family: body, fill: ink2, align: 'right' });
    write(calc.title.toLowerCase(), PAD, 172, { size: 56, fill: ink });
    write(calc.label.toLowerCase(), PAD, 236, { size: 34, fill: ink });

    // The answer: large figures, small units
    const runs = [...panel.querySelector('.answer').children].map(el => ({ text: el.textContent, unit: el.matches('small') }));
    const place = (size, draw) => runs.reduce((x, run, i) => {
        const px = run.unit ? size * .36 : size, gap = run.unit ? size * .05 : 0;
        ctx.font = `${run.unit ? 500 : 300} ${px}px ${display}`;
        if (i) x += gap;
        if (draw) ctx.fillText(run.text, x, 400);
        return x + ctx.measureText(run.text).width + gap;
    }, PAD);
    let size = 176;
    while (place(size) > W - PAD && size > 48) size -= 4;
    ctx.textAlign = 'left';
    ctx.fillStyle = ink;
    place(size, true);

    let y = 452;
    if (note) { write(note, PAD, y, { size: 30, weight: 400, family: body, fill: ink2 }); y += 52; }
    if (lane.length) {
        const shares = lane.map(i => parseFloat(i.style.width) / 100);
        if (shares.length === 1) shares.push(1 - shares[0]);
        const keys = [...panel.querySelectorAll('.lane-key span')].map(k => k.textContent.toLowerCase());
        let x = PAD, keyX = PAD;
        shares.forEach((share, i) => {
            const width = Math.max(4, share * (IN - 6 * (shares.length - 1)));
            ctx.fillStyle = color(`--lane-${i + 1}`);
            ctx.beginPath(); ctx.roundRect(x, y - 14, width, 26, Math.min(13, width / 2)); ctx.fill();
            ctx.beginPath(); ctx.arc(keyX + 10, y + 50, 10, 0, Math.PI * 2); ctx.fill();
            keyX += 34 + write(keys[i], keyX + 32, y + 60, { size: 28, fill: ink }) + 40;
            x += width + 6;
        });
    }

    y = bandHeight + 84;
    const text = color('--color-ink'), muted = color('--color-muted');
    write('breakdown', PAD, y, { size: 40, fill: text });
    y += 14;
    items.forEach(el => {
        if (el.matches('h3')) {
            y += 88;
            write(el.textContent.toLowerCase(), PAD, y - 20, { size: 32, fill: text });
            return;
        }
        y += 78;
        const value = [...el.querySelector('dd').childNodes].map(n => n.textContent).filter(Boolean).join(', ');
        const used = write(value, W - PAD, y - 26, { size: 34, family: body, fill: text, align: 'right', max: IN * .62 });
        write(el.querySelector('dt').textContent, PAD, y - 26, { size: 32, weight: 400, family: body, fill: muted, max: IN - used - 30 });
        ctx.fillStyle = color('--color-rule');
        ctx.fillRect(PAD, y - 1, IN, 2);
    });

    return new Promise((resolve, reject) => canvas.toBlob(b => b ? resolve(b) : reject(new Error('No image')), 'image/png'));
}

// Shares the picture through the device's share menu. Where there isn't one, saves it.
window.shareCalculation = async function (type, button) {
    const calc = CALCULATORS.find(c => c.id === type);
    let file;
    try {
        file = new File([await breakdownImage(type)], `smartcalc-${type}.png`, { type: 'image/png' });
    } catch (e) {
        console.error('Could not make the image:', e);
        flash(button, 'Try again');
        return;
    }
    if (navigator.canShare?.({ files: [file] })) {
        try { await navigator.share({ files: [file], title: calc.title }); return; }
        catch (e) { if (e.name === 'AbortError') return; /* otherwise save it */ }
    }
    const link = document.createElement('a');
    link.href = URL.createObjectURL(file);
    link.download = file.name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 10000);
    flash(button, 'Image saved');
};

// ---------- Wiring ----------
function recalculateOn(ids, calculate) {
    ids.forEach(id => {
        const el = document.getElementById(id);
        el.addEventListener('input', calculate);
        el.addEventListener('change', calculate);
    });
    calculate();
}

function initBodyFat() {
    const gender = document.getElementById('bfGender');
    const showHip = () => { document.getElementById('bfHipContainer').hidden = gender.value !== 'female'; };
    gender.addEventListener('change', showHip);
    showHip();
    recalculateOn(['bfGender', 'bfWeight', 'bfHeight', 'bfWaist', 'bfNeck', 'bfHip'], calculateBodyFat);
}

document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('calculatorPanels').insertAdjacentHTML('beforeend', CALCULATORS.map(renderPanel).join(''));
    renderNavigation();
    const menu = document.getElementById('menu');
    menu.addEventListener('toggle', (e) => document.getElementById('menuBtn').setAttribute('aria-expanded', e.newState === 'open'));
    trackAnswers();
    document.querySelectorAll('#calculatorPanels img').forEach(img => {
        img.addEventListener('error', () => { img.style.visibility = 'hidden'; });
        img.addEventListener('load', () => { img.style.visibility = ''; });
    });
    document.getElementById('footerYear').textContent = new Date().getFullYear();

    const inits = {
        unit: initUnitConverter,
        currency: initCurrencyConverter,
        emi: initEmiCalculator,
        discount: () => recalculateOn(['discPrice', 'discPct', 'discTax'], calculateDiscount),
        tip: () => recalculateOn(['tipBill', 'tipCustom', 'tipPeople'], calculateTip),
        dateage: () => recalculateOn(['dateStart', 'dateEnd'], calculateDateAge),
        fuel: () => recalculateOn(['fuelDist', 'fuelTripType', 'fuelEff', 'fuelPrice', 'fuelPeople', 'fuelTolls'], calculateFuel),
        investment: () => recalculateOn(['invAmount', 'invRate', 'invYears'], calculateInvestment),
        tax: () => recalculateOn(['taxAmount', 'taxRate'], calculateTax),
        salary: () => recalculateOn(['salGross', 'salTax', 'salDed'], calculateSalary),
        inflation: () => recalculateOn(['infAmt', 'infRate', 'infYears'], calculateInflation),
        health: () => recalculateOn(['health-gender', 'health-age', 'health-weight', 'health-height', 'health-activity', 'health-goal'], calculateHealth),
        macros: () => recalculateOn(['macroCals', 'macroDiet', 'macroMeals'], calculateMacros),
        idealweight: () => recalculateOn(['ibwGender', 'ibwHeight', 'ibwFrame'], calculateIdealWeight),
        water: () => recalculateOn(['waterWeight', 'waterExercise', 'waterIntensity', 'waterClimate'], calculateWater),
        bodyfat: initBodyFat
    };
    for (const [id, init] of Object.entries(inits)) {
        try { init(); } catch (e) { console.error(`Could not start the ${id} calculator:`, e); }
    }
    initDisplay();
    setCurrency(store.get('asg_currency') || regionalCurrency(), { save: false });
    document.querySelectorAll('.currency-select').forEach(s => s.addEventListener('change', () => setCurrency(s.value)));

    document.addEventListener('click', (e) => {
        const target = e.target.closest('[data-tab]');
        if (target) window.switchTab(target.dataset.tab);
        const theme = e.target.closest('[data-theme-option]');
        if (theme) window.setTheme(theme.dataset.themeOption);
    });
    const sideBtn = document.getElementById('sideBtn');
    sideBtn.addEventListener('click', toggleSide);
    sideBtn.setAttribute('aria-expanded', document.documentElement.dataset.side !== 'icons');
    window.addEventListener('popstate', () => window.switchTab(location.hash.slice(1), { updateUrl: false }));
    systemDark.addEventListener('change', () => { if ((store.get('asg_theme') || 'system') === 'system') window.setTheme('system'); });

    window.setTheme(store.get('asg_theme') || 'system');
    window.switchTab(location.hash.slice(1), { updateUrl: false });
});
