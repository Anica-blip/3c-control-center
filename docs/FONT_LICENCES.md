# Font Licences

The dashboard has two kinds of fonts. Every font file is kept inside this repo (`public/static/fonts/`) and is served from the dashboard's own address. **Nothing is requested from Google or any other outside server, so no visitor address is sent anywhere.**

The dashboard is open source: anyone who clones it brings their own fonts. The fonts below are 3C's own choices and live in one place (the theme files and `public/static/fonts/`).

## 1. Interface fonts (what the dashboard itself is written in)

| Font | Used for | File | Licence |
|---|---|---|---|
| Open Sans | Body text | `public/static/fonts/open-sans-latin-wght-normal.woff2` | SIL Open Font License 1.1 |
| Raleway | Small labels | `public/static/fonts/raleway-latin-wght-normal.woff2` | SIL Open Font License 1.1 |

Both are Latin subsets (English and Portuguese). The font rules are in `src/theme.css`. Chef revisits these after the company is registered.

## 2. Brand Kit fonts (Admin, Brand Kit, Typography: the HQ fonts only)

Aurion's fonts (games, digital, effects) stay in the Canva Brand Kit - Identity and are not shown in the dashboard.

A font shows real sample text only if its licence lets the file sit in this repo. A paid or system font shows its title only: no file, no sample, no Google link.

| Font | Used in the HQ sets | Shown as | File | Licence |
|---|---|---|---|---|
| Akzidenz-Grotesk | Title (all four sets) | Title only | none (paid Berthold font, web licence sold separately) | Commercial, not in repo |
| Open Sauce | Writing sub-heading and body; Video secondary body | Real sample | `open-sauce-sans-latin-400-normal.woff` | SIL OFL 1.1 |
| Alatsi | Content sub-heading | Real sample | `alatsi-latin-400-normal.woff2` | SIL OFL 1.1 |
| Poppins | Content body; Video primary body | Real sample | `poppins-latin-400-normal.woff2` | SIL OFL 1.1 |
| Bebas Neue (Canva's "Bebas Neue Cyrillic") | Video primary sub-heading | Real sample, open Bebas Neue file (Latin only) | `bebas-neue-latin-400-normal.woff2` | SIL OFL 1.1 |
| Trebuchet MS | Video secondary sub-heading | Title only | none (Microsoft system font) | Not in repo |

All files are Latin, weight 400 (English and Portuguese). The Open Sauce file is the Open Sauce Sans family, kept as `.woff` because the package's `.woff2` copy was damaged.

**Credits and licence notices (SIL Open Font License 1.1, full text at https://openfontlicense.org):**
- Poppins: Copyright 2020 The Poppins Project Authors (https://github.com/itfoundry/Poppins)
- Alatsi: Copyright 2019 The Alatsi Project Authors (https://github.com/SorkinType/Alatsi)
- Bebas Neue: Copyright 2019 The Bebas Neue Project Authors (https://github.com/dharmatype/Bebas-Neue)
- Open Sauce Sans: Copyright (c) 2020 The Open Sauce Sans Authors (https://github.com/marcologous/Open-Sauce-Fonts)
- Open Sans: Copyright The Open Sans Project Authors. Raleway: Copyright The Raleway Project Authors.

The OFL allows use, copying and embedding in this app. The font files were taken from the Fontsource npm packages (OFL-1.1), not from Google.

The same Open Sans and Raleway files are used by the 3C Public Library.

*Designed and Built with ❤️ by Claude (Anthropic) × Chef Anica · 3C Thread To Success™ Cooking Lab 🧪👨‍🍳*
