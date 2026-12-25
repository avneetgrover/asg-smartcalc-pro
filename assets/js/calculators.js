// ASG SmartCalc Pro: calculator logic.
// Every function reads inputs and writes results by element id.
// Markup and navigation live in ui.js.

// Money: one currency for every calculator that shows an amount. Changing it
// changes the symbol and the grouping only. It does not convert the amounts.
const CURRENCY_SYMBOLS = {
    INR: '₹', USD: '$', EUR: '€', GBP: '£', AED: 'AED ', SAR: 'SAR ', QAR: 'QAR ', KWD: 'KWD ', BHD: 'BHD ', OMR: 'OMR ',
    CAD: 'C$', AUD: 'A$', NZD: 'NZ$', SGD: 'S$', JPY: '¥', CNY: 'CN¥', KRW: '₩', THB: '฿', MYR: 'RM ', CHF: 'CHF ',
    ZAR: 'R ', BRL: 'R$', MXN: 'MX$'
};
const CURRENCY_DECIMALS = { JPY: 0, KRW: 0, KWD: 3, BHD: 3, OMR: 3 };
let moneyCurrency = 'USD';

// Rupees group as 50,00,000. Everything else groups as 5,000,000.
const currencyLocale = (code) => code === 'INR' ? 'en-IN' : 'en-US';

// decimals: 0 for whole amounts, 2 for the currency's usual decimals, none for an amount as typed.
function money(value, decimals) {
    const usual = CURRENCY_DECIMALS[moneyCurrency] ?? 2;
    const max = decimals === 0 ? 0 : usual;
    const text = Math.abs(value).toLocaleString(currencyLocale(moneyCurrency), {
        minimumFractionDigits: decimals === undefined ? 0 : max, maximumFractionDigits: max
    });
    const sign = value < 0 && /[1-9]/.test(text) ? '-' : '';
    return sign + CURRENCY_SYMBOLS[moneyCurrency] + text;
}

// Unit converter
const UNIT_DATA = {
    length: { m: { name: 'Meter (m)', ratio: 1, label: 'Meters' }, ft: { name: 'Foot (ft)', ratio: 0.3048, label: 'Feet' }, in: { name: 'Inch (in)', ratio: 0.0254, label: 'Inches' }, km: { name: 'Kilometer (km)', ratio: 1000, label: 'Kilometers' }, mi: { name: 'Mile (mi)', ratio: 1609.344, label: 'Miles' }, cm: { name: 'Centimeter (cm)', ratio: 0.01, label: 'Centimeters' }, mm: { name: 'Millimeter (mm)', ratio: 0.001, label: 'Millimeters' }, yd: { name: 'Yard (yd)', ratio: 0.9144, label: 'Yards' } },
    weight: { kg: { name: 'Kilogram (kg)', ratio: 1, label: 'Kilograms' }, lb: { name: 'Pound (lb)', ratio: 0.45359237, label: 'Pounds' }, g: { name: 'Gram (g)', ratio: 0.001, label: 'Grams' }, oz: { name: 'Ounce (oz)', ratio: 0.028349523125, label: 'Ounces' }, mg: { name: 'Milligram (mg)', ratio: 0.000001, label: 'Milligrams' }, t: { name: 'Metric Ton (t)', ratio: 1000, label: 'Metric Tons' } },
    area: { sqm: { name: 'Square Meter (m²)', ratio: 1, label: 'Square Meters' }, sqft: { name: 'Square Foot (ft²)', ratio: 0.092903, label: 'Square Feet' }, acre: { name: 'Acre (ac)', ratio: 4046.86, label: 'Acres' }, ha: { name: 'Hectare (ha)', ratio: 10000, label: 'Hectares' }, sqkm: { name: 'Square Km (km²)', ratio: 1000000, label: 'Square Kilometers' }, sqmi: { name: 'Square Mile (mi²)', ratio: 2589988.11, label: 'Square Miles' } },
    volume: { l: { name: 'Liter (L)', ratio: 1, label: 'Liters' }, ml: { name: 'Milliliter (mL)', ratio: 0.001, label: 'Milliliters' }, gal: { name: 'Gallon (US)', ratio: 3.78541, label: 'Gallons' }, c: { name: 'Cup (US)', ratio: 0.236588, label: 'Cups' }, floz: { name: 'Fluid Ounce (fl oz)', ratio: 0.0295735, label: 'Fluid Ounces' }, m3: { name: 'Cubic Meter (m³)', ratio: 1000, label: 'Cubic Meters' } },
    temperature: { c: { name: 'Celsius (°C)', label: 'Celsius' }, f: { name: 'Fahrenheit (°F)', label: 'Fahrenheit' }, k: { name: 'Kelvin (K)', label: 'Kelvin' } },
    speed: { kmh: { name: 'Km / Hour (km/h)', ratio: 1, label: 'Km/h' }, mph: { name: 'Miles / Hour (mph)', ratio: 1.60934, label: 'mph' }, ms: { name: 'Meter / Sec (m/s)', ratio: 3.6, label: 'm/s' }, knot: { name: 'Knot (kn)', ratio: 1.852, label: 'Knots' } },
    storage: { mb: { name: 'Megabyte (MB)', ratio: 1, label: 'Megabytes' }, kb: { name: 'Kilobyte (KB)', ratio: 0.001, label: 'Kilobytes' }, gb: { name: 'Gigabyte (GB)', ratio: 1000, label: 'Gigabytes' }, tb: { name: 'Terabyte (TB)', ratio: 1000000, label: 'Terabytes' }, b: { name: 'Byte (B)', ratio: 0.000001, label: 'Bytes' } },
    time: { s: { name: 'Second (s)', ratio: 1, label: 'Seconds' }, min: { name: 'Minute (min)', ratio: 60, label: 'Minutes' }, h: { name: 'Hour (h)', ratio: 3600, label: 'Hours' }, d: { name: 'Day (d)', ratio: 86400, label: 'Days' }, wk: { name: 'Week (wk)', ratio: 604800, label: 'Weeks' }, yr: { name: 'Year (yr)', ratio: 31536000, label: 'Years' } },
    pressure: { bar: { name: 'Bar', ratio: 1, label: 'Bars' }, psi: { name: 'PSI (lb/in²)', ratio: 0.0689476, label: 'PSI' }, pa: { name: 'Pascal (Pa)', ratio: 0.00001, label: 'Pascals' }, atm: { name: 'Atmosphere (atm)', ratio: 1.01325, label: 'Atmospheres' } },
    power: { kw: { name: 'Kilowatt (kW)', ratio: 1, label: 'Kilowatts' }, w: { name: 'Watt (W)', ratio: 0.001, label: 'Watts' }, hp: { name: 'Horsepower (hp)', ratio: 0.7457, label: 'Horsepower' } }
};

function convertTemp(val, fromKey, toKey) {
    let baseInC = val;
    if (fromKey === 'f') baseInC = (val - 32) * (5 / 9);
    else if (fromKey === 'k') baseInC = val - 273.15;
    if (toKey === 'c') return baseInC;
    if (toKey === 'f') return (baseInC * 9 / 5) + 32;
    if (toKey === 'k') return baseInC + 273.15;
    return baseInC;
}

function initUnitConverter() {
    const categoryEl = document.getElementById('unitCategory');
    const fromValEl = document.getElementById('unitFromVal');
    const toValEl = document.getElementById('unitToVal');
    const fromSelectEl = document.getElementById('unitFromSelect');
    const toSelectEl = document.getElementById('unitToSelect');
    const swapBtn = document.getElementById('unitSwapBtn');

    if (!categoryEl || !fromValEl) return;

    function populateSelects(category) {
        const units = UNIT_DATA[category] || UNIT_DATA.length;
        const keys = Object.keys(units);
        fromSelectEl.innerHTML = keys.map(k => `<option value="${k}">${units[k].name}</option>`).join('');
        toSelectEl.innerHTML = keys.map(k => `<option value="${k}">${units[k].name}</option>`).join('');
        if (keys.length > 1) toSelectEl.selectedIndex = 1;
    }

    function updateBreakdown(category, currentVal, currentFromKey) {
        const breakdownEl = document.getElementById('unitResults');
        const units = UNIT_DATA[category];
        if (!breakdownEl || !units) return;
        let html = '';
        for (const key in units) {
            const u = units[key];
            let val = category === 'temperature' ? convertTemp(currentVal, currentFromKey, key) : (currentVal * units[currentFromKey].ratio) / u.ratio;
            const formattedVal = Math.abs(val) < 0.01 && val !== 0 ? val.toFixed(6) : val.toFixed(2);
            html += `<div class="row"><dt>${u.label}</dt><dd>${formattedVal}</dd></div>`;
        }
        breakdownEl.innerHTML = html;
        const symbol = (units[toSelectEl.value].name.match(/\(([^)]+)\)/) || [, units[toSelectEl.value].label])[1];
        const n = parseFloat(toValEl.value) || 0;
        document.getElementById('unitHeadline').textContent = `${n.toLocaleString(undefined, { maximumFractionDigits: 6 })} ${symbol}`;
    }

    function convert(direction = 'from') {
        const category = categoryEl.value;
        const fromKey = fromSelectEl.value;
        const toKey = toSelectEl.value;
        const units = UNIT_DATA[category];
        if (!units || !units[fromKey] || !units[toKey]) return;
        let fromVal = parseFloat(fromValEl.value) || 0;
        let toVal = parseFloat(toValEl.value) || 0;

        if (category === 'temperature') {
            if (direction === 'from') toValEl.value = Number(convertTemp(fromVal, fromKey, toKey).toFixed(2));
            else fromValEl.value = Number(convertTemp(toVal, toKey, fromKey).toFixed(2));
            const formulaEl = document.getElementById('unitFormula');
            if (formulaEl) formulaEl.textContent = `${fromVal} ${units[fromKey].label} = ${toValEl.value} ${units[toKey].label}`;
            updateBreakdown(category, parseFloat(fromValEl.value) || 0, fromKey);
            return;
        }

        if (direction === 'from') toValEl.value = Number(((fromVal * units[fromKey].ratio) / units[toKey].ratio).toFixed(6));
        else fromValEl.value = Number(((toVal * units[toKey].ratio) / units[fromKey].ratio).toFixed(6));

        const formulaEl = document.getElementById('unitFormula');
        if (formulaEl) formulaEl.textContent = `1 ${units[fromKey].name.replace(/\s*\(.*\)/, '')} = ${(units[fromKey].ratio / units[toKey].ratio).toFixed(6)} ${units[toKey].label}`;
        updateBreakdown(category, parseFloat(fromValEl.value) || 0, fromKey);
    }

    categoryEl.addEventListener('change', (e) => { populateSelects(e.target.value); convert('from'); });
    fromValEl.addEventListener('input', () => convert('from'));
    toValEl.addEventListener('input', () => convert('to'));
    fromSelectEl.addEventListener('change', () => convert('from'));
    toSelectEl.addEventListener('change', () => convert('from'));
    swapBtn?.addEventListener('click', () => {
        const temp = fromSelectEl.value;
        fromSelectEl.value = toSelectEl.value;
        toSelectEl.value = temp;
        convert('from');
    });

    populateSelects(categoryEl.value);
    convert('from');
}

// Currency exchange
const currencies = [
    { code: 'USD', country: 'us', name: 'USD - US Dollar' },
    { code: 'INR', country: 'in', name: 'INR - Indian Rupee' },
    { code: 'EUR', country: 'eu', name: 'EUR - Euro' },
    { code: 'GBP', country: 'gb', name: 'GBP - British Pound' },
    { code: 'CAD', country: 'ca', name: 'CAD - Canadian Dollar' },
    { code: 'AUD', country: 'au', name: 'AUD - Australian Dollar' },
    { code: 'AED', country: 'ae', name: 'AED - UAE Dirham' },
    { code: 'SGD', country: 'sg', name: 'SGD - Singapore Dollar' },
    { code: 'JPY', country: 'jp', name: 'JPY - Japanese Yen' },
    { code: 'CHF', country: 'ch', name: 'CHF - Swiss Franc' },
    { code: 'CNY', country: 'cn', name: 'CNY - Chinese Yuan' },
    { code: 'SAR', country: 'sa', name: 'SAR - Saudi Riyal' },
    { code: 'KRW', country: 'kr', name: 'KRW - South Korean Won' },
    { code: 'MYR', country: 'my', name: 'MYR - Malaysian Ringgit' },
    { code: 'THB', country: 'th', name: 'THB - Thai Baht' },
    { code: 'ZAR', country: 'za', name: 'ZAR - South African Rand' },
    { code: 'NZD', country: 'nz', name: 'NZD - New Zealand Dollar' },
    { code: 'BRL', country: 'br', name: 'BRL - Brazilian Real' },
    { code: 'MXN', country: 'mx', name: 'MXN - Mexican Peso' },
    { code: 'QAR', country: 'qa', name: 'QAR - Qatari Riyal' },
    { code: 'KWD', country: 'kw', name: 'KWD - Kuwaiti Dinar' },
    { code: 'BHD', country: 'bh', name: 'BHD - Bahraini Dinar' },
    { code: 'OMR', country: 'om', name: 'OMR - Omani Rial' }
];

const rateCache = {};
const CACHE_DURATION_MS = 10 * 60 * 1000;

async function fetchLiveRates(base) {
    const baseUpper = base.toUpperCase();
    const baseLower = base.toLowerCase();
    const now = Date.now();

    if (rateCache[baseUpper] && (now - rateCache[baseUpper].timestamp) < CACHE_DURATION_MS) {
        return rateCache[baseUpper].rates;
    }

    // 1. Primary: open.er-api.com (Live mid-market rates matching Google Finance)
    try {
        const res = await fetch(`https://open.er-api.com/v6/latest/${baseUpper}`);
        if (res.ok) {
            const data = await res.json();
            if (data && data.result === 'success' && data.rates) {
                rateCache[baseUpper] = { rates: data.rates, timestamp: now };
                return data.rates;
            }
        }
    } catch (e) {
        console.warn('Primary FX API unavailable, trying fallback CDN...', e);
    }

    // 2. Secondary: jsDelivr CDN
    try {
        const res = await fetch(`https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/${baseLower}.min.json`);
        if (res.ok) {
            const data = await res.json();
            if (data && data[baseLower]) {
                const upperRates = {};
                for (const [k, v] of Object.entries(data[baseLower])) {
                    upperRates[k.toUpperCase()] = v;
                }
                rateCache[baseUpper] = { rates: upperRates, timestamp: now };
                return upperRates;
            }
        }
    } catch (e) {
        console.warn('Secondary FX CDN unavailable, trying Cloudflare mirror...', e);
    }

    // 3. Tertiary: Cloudflare Pages mirror
    const res = await fetch(`https://latest.currency-api.pages.dev/v1/currencies/${baseLower}.min.json`);
    if (!res.ok) throw new Error('Unable to connect to live exchange rate services.');
    const data = await res.json();
    const upperRates = {};
    for (const [k, v] of Object.entries(data[baseLower])) {
        upperRates[k.toUpperCase()] = v;
    }
    rateCache[baseUpper] = { rates: upperRates, timestamp: now };
    return upperRates;
}

function initCurrencyConverter() {
    const fromSelect = document.getElementById('currFrom');
    const toSelect = document.getElementById('currTo');
    const amtInput = document.getElementById('currAmt');
    const swapBtn = document.getElementById('currSwapBtn');

    if (!fromSelect || !toSelect) return;

    fromSelect.innerHTML = '';
    toSelect.innerHTML = '';
    currencies.forEach(c => {
        fromSelect.appendChild(new Option(c.name, c.code));
        toSelect.appendChild(new Option(c.name, c.code));
    });

    fromSelect.value = 'USD';
    toSelect.value = 'INR';

    amtInput?.addEventListener('input', calculate);
    fromSelect?.addEventListener('change', () => { updateFlags(); calculate(); });
    toSelect?.addEventListener('change', () => { updateFlags(); calculate(); });
    swapBtn?.addEventListener('click', () => {
        const temp = fromSelect.value;
        fromSelect.value = toSelect.value;
        toSelect.value = temp;
        updateFlags();
        calculate();
    });

    updateFlags();
    calculate();

    function updateFlags() {
        const fromCurr = currencies.find(c => c.code === fromSelect.value);
        const toCurr = currencies.find(c => c.code === toSelect.value);
        if (fromCurr) document.getElementById('currFromFlag').src = `https://flagcdn.com/w40/${fromCurr.country}.png`;
        if (toCurr) document.getElementById('currToFlag').src = `https://flagcdn.com/w40/${toCurr.country}.png`;
    }

    function updateReceipt(amt, from, to, rate, total) {
        const receiptInput = document.getElementById('receiptCurrInput');
        const receiptTarget = document.getElementById('receiptCurrTarget');
        const receiptRate = document.getElementById('receiptCurrRate');
        const receiptDate = document.getElementById('receipt-date-currency');

        if (receiptInput) receiptInput.textContent = `${amt.toLocaleString(currencyLocale(from))} ${from}`;
        if (receiptTarget) receiptTarget.textContent = to;
        if (receiptRate) receiptRate.textContent = `1 ${from} = ${rate.toFixed(4)} ${to}`;
        if (receiptDate) receiptDate.textContent = new Date().toLocaleString();
    }

    async function calculate() {
        const amt = parseFloat(amtInput?.value) || 0;
        const from = fromSelect.value;
        const to = toSelect.value;
        const output = document.getElementById('currOutput');
        const status = document.getElementById('currStatus');

        if (from === to) {
            const formattedVal = amt.toLocaleString(currencyLocale(to), { minimumFractionDigits: 2, maximumFractionDigits: 2 });
            if (output) output.textContent = `${to} ${formattedVal}`;
            if (status) status.textContent = `1 ${from} = 1.0000 ${to}`;
            updateReceipt(amt, from, to, 1, amt);
            return;
        }

        try {
            if (status) status.textContent = 'Fetching live market rate...';
            const rates = await fetchLiveRates(from);
            const rate = rates ? rates[to] : null;

            if (rate) {
                const total = amt * rate;
                const formattedVal = total.toLocaleString(currencyLocale(to), { minimumFractionDigits: 2, maximumFractionDigits: 2 });
                if (output) output.textContent = `${to} ${formattedVal}`;
                if (status) status.textContent = `1 ${from} = ${rate.toFixed(4)} ${to}, live mid-market rate`;
                updateReceipt(amt, from, to, rate, total);
            } else {
                if (output) output.textContent = 'No rate';
                if (status) status.textContent = `No rate available from ${from} to ${to}`;
            }
        } catch (err) {
            console.error('Exchange rate error:', err);
            if (output) output.textContent = 'No rate';
            if (status) status.textContent = 'Could not reach the rate service. Check your connection, then change the amount to retry.';
        }
    }
}

// Loan EMI
let currentCategory = 'home';
let currentFrequency = 'monthly';
let currentTenureUnit = 'years';

function initEmiCalculator() {
    const amountInput = document.getElementById('emiAmount');
    const rateInput = document.getElementById('emiRate');
    const tenureInput = document.getElementById('emiTenure');
    if (!amountInput) return;

    [amountInput, rateInput, tenureInput].forEach(input => {
        if (input) input.addEventListener('input', calculateEmi);
    });

    calculateEmi();
}

window.setLoanCategory = function(cat) {
    currentCategory = cat;
    ['home', 'car', 'other'].forEach(c => {
        const btn = document.getElementById(`cat-${c}`);
        if (btn) btn.setAttribute('aria-pressed', c === cat);
    });
    const rateInput = document.getElementById('emiRate');
    if (rateInput) {
        if (cat === 'home') rateInput.value = 8.5;
        if (cat === 'car') rateInput.value = 9.2;
        if (cat === 'other') rateInput.value = 11.5;
    }
    calculateEmi();
};

function calculateEmi() {
    const p = parseFloat(document.getElementById('emiAmount')?.value) || 0;
    const annualRate = parseFloat(document.getElementById('emiRate')?.value) || 0;
    const rawTenure = parseFloat(document.getElementById('emiTenure')?.value) || 0;
    const totalYears = currentTenureUnit === 'months' ? rawTenure / 12 : rawTenure;
    let periodsPerYear = 12;

    if (currentFrequency === 'biweekly') periodsPerYear = 26;
    else if (currentFrequency === 'weekly') periodsPerYear = 52;

    const totalPeriods = totalYears * periodsPerYear;
    let periodicRate = (annualRate / 100) / periodsPerYear;
    let periodicPayment = 0;
    let totalPayable = 0;
    let totalInterest = 0;

    if (periodicRate > 0 && totalPeriods > 0) {
        periodicPayment = (p * periodicRate * Math.pow(1 + periodicRate, totalPeriods)) / (Math.pow(1 + periodicRate, totalPeriods) - 1);
        totalPayable = periodicPayment * totalPeriods;
        totalInterest = totalPayable - p;
    } else {
        periodicPayment = totalPeriods > 0 ? p / totalPeriods : 0;
        totalPayable = p;
    }

    setShare('emiSplit', totalPayable > 0 ? p / totalPayable : 1);

    const emiEl = document.getElementById('emiOutput');
    const princEl = document.getElementById('emiPrincipalText');
    const intEl = document.getElementById('emiInterestText');
    const totEl = document.getElementById('emiTotalText');

    if (emiEl) emiEl.textContent = money(periodicPayment, 0);
    if (princEl) princEl.textContent = money(p, 0);
    if (intEl) intEl.textContent = money(totalInterest, 0);
    if (totEl) totEl.textContent = money(totalPayable, 0);

    if (document.getElementById('receiptEmiCat')) document.getElementById('receiptEmiCat').textContent = ({ home: 'Home', car: 'Car', other: 'Personal' })[currentCategory];
    if (document.getElementById('receiptEmiRate')) document.getElementById('receiptEmiRate').textContent = annualRate + '% p.a.';
    if (document.getElementById('receiptEmiTenure')) document.getElementById('receiptEmiTenure').textContent = rawTenure + ' ' + currentTenureUnit;
}

// Investment and SIP
let invMode = 'sip';
window.setInvestmentMode = function(mode) {
    invMode = mode;
    document.getElementById('inv-mode-sip')?.setAttribute('aria-pressed', mode === 'sip');
    document.getElementById('inv-mode-compound')?.setAttribute('aria-pressed', mode !== 'sip');
    const label = document.getElementById('inv-primary-label');
    if (label) label.textContent = mode === 'sip' ? 'Monthly investment' : 'Principal amount';
    calculateInvestment();
};

window.calculateInvestment = function() {
    const p = parseFloat(document.getElementById('invAmount')?.value) || 0;
    const r = parseFloat(document.getElementById('invRate')?.value) || 0;
    const y = parseFloat(document.getElementById('invYears')?.value) || 0;
    let invested = 0, totalVal = 0;
    if (invMode === 'sip') {
        const i = r / 12 / 100, n = y * 12;
        invested = p * n;
        totalVal = i > 0 ? p * ((Math.pow(1 + i, n) - 1) / i) * (1 + i) : invested;
    } else {
        invested = p;
        totalVal = p * Math.pow(1 + (r / 100), y);
    }
    const returns = totalVal - invested;
    setShare('invSplit', totalVal > 0 ? invested / totalVal : 1);

    if (document.getElementById('receiptInvMode')) document.getElementById('receiptInvMode').textContent = invMode === 'sip' ? 'SIP' : 'Compound interest';
    if (document.getElementById('receiptInvInputTitle')) document.getElementById('receiptInvInputTitle').textContent = invMode === 'sip' ? 'Monthly contribution' : 'Principal';
    if (document.getElementById('receiptInvInputVal')) document.getElementById('receiptInvInputVal').textContent = money(p);
    if (document.getElementById('receiptInvRate')) document.getElementById('receiptInvRate').textContent = r + '% p.a.';
    if (document.getElementById('receiptInvTenure')) document.getElementById('receiptInvTenure').textContent = y + ' years';

    if (document.getElementById('invPrincipalText')) document.getElementById('invPrincipalText').textContent = money(invested, 0);
    if (document.getElementById('invReturnsText')) document.getElementById('invReturnsText').textContent = money(returns > 0 ? returns : 0, 0);
    if (document.getElementById('invTotalText')) document.getElementById('invTotalText').textContent = money(totalVal, 0);
};

// Tax
window.calculateTax = function() {
    const amt = parseFloat(document.getElementById('taxAmount')?.value) || 0;
    const r = parseFloat(document.getElementById('taxRate')?.value) || 0;
    const taxVal = amt * (r / 100);
    const gross = amt + taxVal;
    if (document.getElementById('receiptTaxBase')) document.getElementById('receiptTaxBase').textContent = money(amt);
    if (document.getElementById('receiptTaxRate')) document.getElementById('receiptTaxRate').textContent = r + '%';
    if (document.getElementById('taxNetText')) document.getElementById('taxNetText').textContent = money(amt, 2);
    if (document.getElementById('taxAmountText')) document.getElementById('taxAmountText').textContent = money(taxVal, 2);
    if (document.getElementById('taxGrossText')) document.getElementById('taxGrossText').textContent = money(gross, 2);
};

// Tip and split bill
window.calculateTip = function() {
    const bill = parseFloat(document.getElementById('tipBill')?.value) || 0;
    const pct = parseFloat(document.getElementById('tipCustom')?.value) || 0;
    const people = parseInt(document.getElementById('tipPeople')?.value) || 1;
    const tipAmt = bill * (pct / 100);
    const total = bill + tipAmt;
    const perPerson = total / (people > 0 ? people : 1);
    if (document.getElementById('receiptTipBill')) document.getElementById('receiptTipBill').textContent = money(bill, 2);
    if (document.getElementById('receiptTipPct')) document.getElementById('receiptTipPct').textContent = pct + '%';
    if (document.getElementById('receiptTipPeople')) document.getElementById('receiptTipPeople').textContent = people + (people === 1 ? ' person' : ' people');
    if (document.getElementById('tipAmountText')) document.getElementById('tipAmountText').textContent = money(tipAmt, 2);
    if (document.getElementById('tipTotalText')) document.getElementById('tipTotalText').textContent = money(total, 2);
    if (document.getElementById('tipPerPersonText')) document.getElementById('tipPerPersonText').textContent = money(perPerson, 2);
};

// Health and fitness
function calculateHealth() {
    const gender = document.getElementById('health-gender')?.value || 'male';
    const age = parseFloat(document.getElementById('health-age')?.value) || 25;
    const weight = parseFloat(document.getElementById('health-weight')?.value) || 70;
    const height = parseFloat(document.getElementById('health-height')?.value) || 175;
    const activity = parseFloat(document.getElementById('health-activity')?.value) || 1.55;
    const goal = document.getElementById('health-goal')?.value || 'maintain';

    const heightM = height / 100;
    const bmi = heightM > 0 ? (weight / (heightM * heightM)) : 0;

    let bmiCategory = 'Normal';
    let badgeClass = 'good';
    if (bmi < 18.5) {
        bmiCategory = 'Underweight';
        badgeClass = 'low';
    } else if (bmi >= 25 && bmi < 30) {
        bmiCategory = 'Overweight';
        badgeClass = 'warn';
    } else if (bmi >= 30) {
        bmiCategory = 'Obese';
        badgeClass = 'high';
    }

    // Mifflin-St Jeor BMR Equation
    let bmr = (10 * weight) + (6.25 * height) - (5 * age);
    bmr += (gender === 'male' ? 5 : -161);

    const tdee = Math.round(bmr * activity);

    // Goal Calorie Offsets
    let targetCals = tdee;
    if (goal === 'lose') targetCals = Math.max(1200, tdee - 500);
    else if (goal === 'mild-lose') targetCals = Math.max(1200, tdee - 250);
    else if (goal === 'mild-gain') targetCals = tdee + 250;
    else if (goal === 'gain') targetCals = tdee + 500;

    // Healthy weight range for this height (BMI 18.5 - 24.9)
    const minHealthy = (18.5 * heightM * heightM).toFixed(1);
    const maxHealthy = (24.9 * heightM * heightM).toFixed(1);

    // Update Elements
    const genderLabel = gender === 'male' ? 'Male' : 'Female';
    if (document.getElementById('receiptHealthProfile')) document.getElementById('receiptHealthProfile').textContent = `${genderLabel}, ${age} years`;
    if (document.getElementById('receiptHealthInput')) document.getElementById('receiptHealthInput').textContent = `${weight.toFixed(1)} kg, ${height} cm`;
    if (document.getElementById('receiptHealthIdealRange')) document.getElementById('receiptHealthIdealRange').textContent = `${minHealthy} - ${maxHealthy} kg`;

    if (document.getElementById('res-bmi')) document.getElementById('res-bmi').textContent = bmi.toFixed(1);
    const badgeEl = document.getElementById('res-bmi-badge');
    if (badgeEl) {
        badgeEl.textContent = bmiCategory;
        badgeEl.className = `badge ${badgeClass}`;
    }

    if (document.getElementById('res-bmr')) document.getElementById('res-bmr').textContent = `${Math.round(bmr).toLocaleString()} kcal`;
    if (document.getElementById('res-tdee')) document.getElementById('res-tdee').textContent = `${tdee.toLocaleString()} kcal`;
    if (document.getElementById('res-target-cals')) document.getElementById('res-target-cals').textContent = `${targetCals.toLocaleString()} kcal`;

    if (document.getElementById('health-loss-val')) document.getElementById('health-loss-val').textContent = `${Math.max(1200, tdee - 500).toLocaleString()} kcal`;
    if (document.getElementById('health-maintain-val')) document.getElementById('health-maintain-val').textContent = `${tdee.toLocaleString()} kcal`;
    if (document.getElementById('health-gain-val')) document.getElementById('health-gain-val').textContent = `${(tdee + 500).toLocaleString()} kcal`;
}

// Discount and sale
function calculateDiscount() {
    const orig = parseFloat(document.getElementById('discPrice')?.value) || 0;
    const pct = parseFloat(document.getElementById('discPct')?.value) || 0;
    const tax = parseFloat(document.getElementById('discTax')?.value) || 0;

    const saved = orig * (pct / 100);
    const discounted = orig - saved;
    const finalTotal = discounted * (1 + (tax / 100));

    if (document.getElementById('receiptDiscOrig')) document.getElementById('receiptDiscOrig').textContent = money(orig, 2);
    if (document.getElementById('receiptDiscRate')) document.getElementById('receiptDiscRate').textContent = pct + '%';
    if (document.getElementById('receiptDiscSaved')) document.getElementById('receiptDiscSaved').textContent = money(saved, 2);
    if (document.getElementById('discFinalPreTax')) document.getElementById('discFinalPreTax').textContent = money(discounted, 2);
    if (document.getElementById('discFinalTotal')) document.getElementById('discFinalTotal').textContent = money(finalTotal, 2);
}

// Date and age
function calculateDateAge() {
    const sVal = document.getElementById('dateStart')?.value;
    const eVal = document.getElementById('dateEnd')?.value;
    if (!sVal || !eVal) return;

    const d1 = new Date(sVal);
    const d2 = new Date(eVal);
    const diffMs = d2 - d1;
    const diffDays = Math.max(0, Math.floor(diffMs / (1000 * 60 * 60 * 24)));
    const diffWeeks = (diffDays / 7).toFixed(1);

    let years = d2.getFullYear() - d1.getFullYear();
    let months = d2.getMonth() - d1.getMonth();
    let days = d2.getDate() - d1.getDate();

    if (days < 0) {
        months -= 1;
        days += 30;
    }
    if (months < 0) {
        years -= 1;
        months += 12;
    }

    if (document.getElementById('dateTotalDays')) document.getElementById('dateTotalDays').textContent = diffDays.toLocaleString() + ' days';
    if (document.getElementById('dateTotalWeeks')) document.getElementById('dateTotalWeeks').textContent = diffWeeks.toLocaleString() + ' weeks';
    if (document.getElementById('dateExactAge')) document.getElementById('dateExactAge').textContent = `${Math.max(0, years)}y ${Math.max(0, months)}m ${Math.max(0, days)}d`;
}

// Salary take-home
function calculateSalary() {
    const gross = parseFloat(document.getElementById('salGross')?.value) || 0;
    const tax = parseFloat(document.getElementById('salTax')?.value) || 0;
    const ded = parseFloat(document.getElementById('salDed')?.value) || 0;

    const totalRate = tax + ded;
    const netAnnual = gross * (1 - (totalRate / 100));
    const monthly = netAnnual / 12;

    if (document.getElementById('salGrossText')) document.getElementById('salGrossText').textContent = money(gross);
    if (document.getElementById('salTaxText')) document.getElementById('salTaxText').textContent = totalRate + '%';
    if (document.getElementById('salNetAnnual')) document.getElementById('salNetAnnual').textContent = money(netAnnual, 0);
    if (document.getElementById('salMonthly')) document.getElementById('salMonthly').textContent = money(monthly, 0);
}

// Inflation
function calculateInflation() {
    const amt = parseFloat(document.getElementById('infAmt')?.value) || 0;
    const r = parseFloat(document.getElementById('infRate')?.value) || 0;
    const y = parseFloat(document.getElementById('infYears')?.value) || 0;

    const futureCost = amt * Math.pow(1 + (r / 100), y);
    const power = amt / Math.pow(1 + (r / 100), y);

    if (document.getElementById('infAmtText')) document.getElementById('infAmtText').textContent = money(amt);
    if (document.getElementById('infRateText')) document.getElementById('infRateText').textContent = r + '%';
    if (document.getElementById('infFutureCost')) document.getElementById('infFutureCost').textContent = money(futureCost, 0);
    if (document.getElementById('infPower')) document.getElementById('infPower').textContent = money(power, 0);
}

// Fuel and trip splitter
function calculateFuel() {
    const rawDist = parseFloat(document.getElementById('fuelDist')?.value) || 0;
    const tripMult = parseFloat(document.getElementById('fuelTripType')?.value) || 1;
    const dist = rawDist * tripMult;
    const eff = parseFloat(document.getElementById('fuelEff')?.value) || 15;
    const price = parseFloat(document.getElementById('fuelPrice')?.value) || 0;
    const people = Math.max(1, parseInt(document.getElementById('fuelPeople')?.value) || 1);
    const tolls = parseFloat(document.getElementById('fuelTolls')?.value) || 0;

    const safeEff = eff > 0 ? eff : 1;
    const litres = dist / safeEff;
    const fuelCost = litres * price;
    const totalCost = fuelCost + tolls;
    const perPerson = totalCost / people;

    const lPer100km = (100 / safeEff).toFixed(1);
    const mpg = (safeEff * 2.35215).toFixed(1);

    if (document.getElementById('fuelDistText')) {
        document.getElementById('fuelDistText').textContent = `${dist.toLocaleString()} km ${tripMult === 2 ? '(round trip)' : ''}`;
    }
    if (document.getElementById('fuelLitresText')) {
        document.getElementById('fuelLitresText').textContent = `${litres.toFixed(1)} L (${lPer100km} L/100km)`;
    }
    if (document.getElementById('fuelMpgText')) {
        document.getElementById('fuelMpgText').textContent = `${mpg} MPG (US)`;
    }
    if (document.getElementById('fuelTollsText')) {
        document.getElementById('fuelTollsText').textContent = money(tolls, 2);
    }
    if (document.getElementById('fuelCostOnly')) {
        document.getElementById('fuelCostOnly').textContent = money(fuelCost, 2);
    }
    if (document.getElementById('fuelTotalCost')) {
        document.getElementById('fuelTotalCost').textContent = money(totalCost, 2);
    }
    if (document.getElementById('fuelPerPerson')) {
        document.getElementById('fuelPerPerson').textContent = money(perPerson, 2);
    }
}

// Macro nutrition
function calculateMacros() {
    const cals = parseFloat(document.getElementById('macroCals')?.value) || 2000;
    const diet = document.getElementById('macroDiet')?.value || 'balanced';
    const meals = parseInt(document.getElementById('macroMeals')?.value) || 4;

    let pRatio = 0.30, cRatio = 0.40, fRatio = 0.30;
    if (diet === 'highprotein') { pRatio = 0.40; cRatio = 0.35; fRatio = 0.25; }
    else if (diet === 'lowcarb') { pRatio = 0.40; cRatio = 0.15; fRatio = 0.45; }
    else if (diet === 'bodybuilder') { pRatio = 0.35; cRatio = 0.45; fRatio = 0.20; }
    else if (diet === 'endurance') { pRatio = 0.20; cRatio = 0.60; fRatio = 0.20; }

    const pGrams = Math.round((cals * pRatio) / 4);
    const cGrams = Math.round((cals * cRatio) / 4);
    const fGrams = Math.round((cals * fRatio) / 9);

    const mealP = (pGrams / meals).toFixed(1);
    const mealC = (cGrams / meals).toFixed(1);
    const mealF = (fGrams / meals).toFixed(1);
    const mealKcal = Math.round(cals / meals);

    // Update Percentage Labels & Bars
    if (document.getElementById('pctProtein')) document.getElementById('pctProtein').textContent = `${Math.round(pRatio * 100)}%`;
    if (document.getElementById('pctCarbs')) document.getElementById('pctCarbs').textContent = `${Math.round(cRatio * 100)}%`;
    if (document.getElementById('pctFats')) document.getElementById('pctFats').textContent = `${Math.round(fRatio * 100)}%`;
    if (document.getElementById('barProtein')) document.getElementById('barProtein').style.width = `${pRatio * 100}%`;
    if (document.getElementById('barCarbs')) document.getElementById('barCarbs').style.width = `${cRatio * 100}%`;
    if (document.getElementById('barFats')) document.getElementById('barFats').style.width = `${fRatio * 100}%`;

    // Update Receipt
    if (document.getElementById('macroTotalCals')) document.getElementById('macroTotalCals').textContent = `${Math.round(cals).toLocaleString()} kcal`;
    if (document.getElementById('macroProtein')) document.getElementById('macroProtein').textContent = `${pGrams}g (${Math.round(cals * pRatio)} kcal)`;
    if (document.getElementById('macroCarbs')) document.getElementById('macroCarbs').textContent = `${cGrams}g (${Math.round(cals * cRatio)} kcal)`;
    if (document.getElementById('macroFats')) document.getElementById('macroFats').textContent = `${fGrams}g (${Math.round(cals * fRatio)} kcal)`;

    if (document.getElementById('macroMealCountText')) document.getElementById('macroMealCountText').textContent = `${meals} meals`;
    if (document.getElementById('macroMealProtein')) document.getElementById('macroMealProtein').textContent = `${mealP}g`;
    if (document.getElementById('macroMealCarbs')) document.getElementById('macroMealCarbs').textContent = `${mealC}g`;
    if (document.getElementById('macroMealFats')) document.getElementById('macroMealFats').textContent = `${mealF}g`;
    if (document.getElementById('macroMealCals')) document.getElementById('macroMealCals').textContent = `${mealKcal} kcal`;
}

// Ideal body weight
function calculateIdealWeight() {
    const gender = document.getElementById('ibwGender')?.value || 'male';
    const hCm = parseFloat(document.getElementById('ibwHeight')?.value) || 175;
    const frame = document.getElementById('ibwFrame')?.value || 'medium';

    const hInches = hCm / 2.54;
    const inchesOver5ft = Math.max(0, hInches - 60);

    let devine = 0, robinson = 0, miller = 0, hamwi = 0;
    if (gender === 'male') {
        devine = 50.0 + (2.3 * inchesOver5ft);
        robinson = 52.0 + (1.9 * inchesOver5ft);
        miller = 56.2 + (1.41 * inchesOver5ft);
        hamwi = 48.0 + (2.7 * inchesOver5ft);
    } else {
        devine = 45.5 + (2.3 * inchesOver5ft);
        robinson = 49.0 + (1.7 * inchesOver5ft);
        miller = 53.1 + (1.36 * inchesOver5ft);
        hamwi = 45.5 + (2.2 * inchesOver5ft);
    }

    // Body frame size modifier
    let frameMult = 1.0;
    if (frame === 'small') frameMult = 0.90;
    else if (frame === 'large') frameMult = 1.10;

    devine *= frameMult;
    robinson *= frameMult;
    miller *= frameMult;
    hamwi *= frameMult;

    // Healthy BMI 18.5 - 24.9
    const heightM = hCm / 100;
    const bmiMin = 18.5 * heightM * heightM;
    const bmiMax = 24.9 * heightM * heightM;

    const formulaMin = Math.min(devine, robinson, miller, hamwi);
    const formulaMax = Math.max(devine, robinson, miller, hamwi);

    const toLbs = (kg) => `${Math.round(kg * 2.20462)} lbs`;

    if (document.getElementById('ibwDevine')) {
        document.getElementById('ibwDevine').textContent = `${devine.toFixed(1)} kg (${toLbs(devine)})`;
    }
    if (document.getElementById('ibwRobinson')) {
        document.getElementById('ibwRobinson').textContent = `${robinson.toFixed(1)} kg (${toLbs(robinson)})`;
    }
    if (document.getElementById('ibwMiller')) {
        document.getElementById('ibwMiller').textContent = `${miller.toFixed(1)} kg (${toLbs(miller)})`;
    }
    if (document.getElementById('ibwHamwi')) {
        document.getElementById('ibwHamwi').textContent = `${hamwi.toFixed(1)} kg (${toLbs(hamwi)})`;
    }
    if (document.getElementById('ibwBmiRange')) {
        document.getElementById('ibwBmiRange').textContent = `${bmiMin.toFixed(1)} - ${bmiMax.toFixed(1)} kg`;
    }
    if (document.getElementById('ibwRange')) {
        document.getElementById('ibwRange').textContent = `${formulaMin.toFixed(1)} - ${formulaMax.toFixed(1)} kg`;
        document.getElementById('ibwRangeLbs').textContent = `${toLbs(formulaMin)} - ${toLbs(formulaMax)}`;
    }
}

// Daily water intake
function calculateWater() {
    const w = parseFloat(document.getElementById('waterWeight')?.value) || 70;
    const ex = parseFloat(document.getElementById('waterExercise')?.value) || 0;
    const intensity = parseFloat(document.getElementById('waterIntensity')?.value) || 0.35;
    const climateExtra = parseFloat(document.getElementById('waterClimate')?.value) || 0;

    const base = w * 0.035;
    const exExtra = (ex / 30) * intensity;
    const totalLiters = base + exExtra + climateExtra;
    const glasses = Math.round(totalLiters / 0.25);
    const bottles = (totalLiters / 0.5).toFixed(1);

    if (document.getElementById('waterBaseline')) document.getElementById('waterBaseline').textContent = `${base.toFixed(2)} L`;
    if (document.getElementById('waterExOffset')) document.getElementById('waterExOffset').textContent = `+${exExtra.toFixed(2)} L`;
    if (document.getElementById('waterClimateOffset')) document.getElementById('waterClimateOffset').textContent = `+${climateExtra.toFixed(2)} L`;
    if (document.getElementById('waterBottles')) document.getElementById('waterBottles').textContent = bottles;
    if (document.getElementById('waterTarget')) document.getElementById('waterTarget').textContent = `${totalLiters.toFixed(2)} L`;
    if (document.getElementById('waterGlasses')) document.getElementById('waterGlasses').textContent = glasses;

    // Schedule breakdown
    if (document.getElementById('waterScheduleMorning')) document.getElementById('waterScheduleMorning').textContent = `${(totalLiters * 0.35).toFixed(2)} L`;
    if (document.getElementById('waterScheduleAfternoon')) document.getElementById('waterScheduleAfternoon').textContent = `${(totalLiters * 0.45).toFixed(2)} L`;
    if (document.getElementById('waterScheduleEvening')) document.getElementById('waterScheduleEvening').textContent = `${(totalLiters * 0.20).toFixed(2)} L`;
}

// Body fat
function calculateBodyFat() {
    const gender = document.getElementById('bfGender')?.value || 'male';
    const weight = parseFloat(document.getElementById('bfWeight')?.value) || 75;
    const height = parseFloat(document.getElementById('bfHeight')?.value) || 175;
    const waist = parseFloat(document.getElementById('bfWaist')?.value) || 82;
    const neck = parseFloat(document.getElementById('bfNeck')?.value) || 38;
    const hip = parseFloat(document.getElementById('bfHip')?.value) || 95;

    // US Navy method, metric (centimetres)
    const girth = gender === 'male' ? waist - neck : waist + hip - neck;
    if (girth <= 0) {
        document.getElementById('bfResultPct').textContent = 'No result';
        document.getElementById('bfFatMass').textContent = 'Not available';
        document.getElementById('bfLeanMass').textContent = 'Not available';
        document.getElementById('bfCategoryBadge').textContent = 'Neck must be smaller than waist';
        return;
    }

    let bodyFatPct = 15;
    if (gender === 'male') {
        bodyFatPct = 495 / (1.0324 - 0.19077 * Math.log10(girth) + 0.15456 * Math.log10(height)) - 450;
    } else {
        bodyFatPct = 495 / (1.29579 - 0.35004 * Math.log10(girth) + 0.22100 * Math.log10(height)) - 450;
    }

    bodyFatPct = Math.max(2, Math.min(55, bodyFatPct));
    const fatMass = weight * (bodyFatPct / 100);
    const leanMass = weight - fatMass;

    // ACE Body Fat Categories
    let category = 'Fitness';
    let badgeClass = 'good';
    if (gender === 'male') {
        if (bodyFatPct < 6) { category = 'Essential Fat'; badgeClass = 'low'; }
        else if (bodyFatPct <= 13) { category = 'Athletes'; badgeClass = 'top'; }
        else if (bodyFatPct <= 17) { category = 'Fitness'; badgeClass = 'good'; }
        else if (bodyFatPct <= 24) { category = 'Average'; badgeClass = 'warn'; }
        else { category = 'High / Obese'; badgeClass = 'high'; }
    } else {
        if (bodyFatPct < 14) { category = 'Essential Fat'; badgeClass = 'low'; }
        else if (bodyFatPct <= 20) { category = 'Athletes'; badgeClass = 'top'; }
        else if (bodyFatPct <= 24) { category = 'Fitness'; badgeClass = 'good'; }
        else if (bodyFatPct <= 31) { category = 'Average'; badgeClass = 'warn'; }
        else { category = 'High / Obese'; badgeClass = 'high'; }
    }

    if (document.getElementById('bfFatMass')) document.getElementById('bfFatMass').textContent = `${fatMass.toFixed(1)} kg`;
    if (document.getElementById('bfLeanMass')) document.getElementById('bfLeanMass').textContent = `${leanMass.toFixed(1)} kg`;
    if (document.getElementById('bfResultPct')) document.getElementById('bfResultPct').textContent = `${bodyFatPct.toFixed(1)}%`;
    const catBadge = document.getElementById('bfCategoryBadge');
    if (catBadge) {
        catBadge.textContent = category;
        catBadge.className = `badge ${badgeClass}`;
    }
}

// Sets the width of the first segment in a two-part bar (0 to 1).
function setShare(id, share) {
    const el = document.getElementById(id);
    if (el) el.style.width = `${Math.max(0, Math.min(1, share || 0)) * 100}%`;
}
