# asg_smartcalc-pro
# ASG SmartCalc Pro v1.2.2 🧮✨

![Project Version](https://img.shields.io/badge/version-1.2.2%20Pro-purple?style=for-the-badge)
![License](https://img.shields.io/badge/license-MIT-blue?style=for-the-badge)

**ASG SmartCalc Pro** is a set of 16 everyday, finance and health calculators that runs in any browser, on phones, tablets and desktops.

**Live:** https://avneetgrover.github.io/asg-smartcalc-pro/

---

## 🚀 Key Features

* **Everyday essentials:** unit converter, currency exchange with live rates, discount and sale, tip and split bill, date and age, fuel and trip splitter.
* **Finance and tax:** loan EMI, investment and SIP, tax, salary take-home, inflation.
* **Health and lifestyle:** BMI and calories, macro nutrition, ideal body weight, daily water intake, body fat percentage.
* **Your currency:** choose from 23 currencies. The choice applies to every money calculator and is remembered. It changes the symbol and grouping (₹50,00,000 for rupees) and does not convert amounts.
* **Share as an image:** Share creates a picture of the answer and its full breakdown.
* **Print:** a clean receipt of the answer and breakdown.
* **Light, dark and automatic themes**, and a sidebar that shrinks to icons.

---

## 🛠️ Built With

* HTML, CSS and plain JavaScript, with no build step and no framework
* [Lucide](https://lucide.dev/) icons (ISC), inlined in `index.html`
* Outfit and Onest fonts, plus the rupee sign from Poppins (SIL Open Font License), stored in `assets/fonts/`
* Design rules and theme from [Hallmark](https://github.com/Nutlope/hallmark) (MIT)

---

## 📁 Project Structure

```text
asg-smartcalc-pro/
├── index.html               # Page shell and icons
├── README.md
└── assets/
    ├── css/
    │   ├── tokens.css       # Colours, sizes and spacing (light, dark, print)
    │   ├── base.css         # Shared base styles
    │   └── app.css          # Layout and components
    ├── fonts/
    └── js/
        ├── calculators.js   # Calculations and currency formatting
        ├── ui.js            # Screens, menu, theme, print and share
        ├── app.js           # Previous version, no longer loaded
        └── modules/         # Previous version, no longer loaded
```
