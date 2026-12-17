# BLOOD&LIFE — Clinical Editorial Design System (`DESIGN.md`)

**Direction:** Clinical Editorial & Civic Emergency Dispatch Infrastructure  
**Synthesized from:** `ui-ux-pro-max`, `awesome-design-md` (Anthropic warm paper + Al Jazeera dispatch urgency + Stripe tabular telemetry), and `impeccable` craft-floor standards.

## 1. Visual World & Anti-Patterns
- **Surface World:** Daylight sections alternate intentionally between warm ivory paper (`#FAF9F6`), crisp medical white (`#FFFFFF`), stone tint (`#F4F2EC`), and one high-contrast Deep Oxblood architectural telemetry band (`#5F0A19`), plus full Obsidian Dark Mode (`#090B0E` / `#101318`).
- **Strictly Forbidden:**
  - Floating pill kickers/eyebrows above section headings (lead cleanly with editorial typographic hierarchy or hairline rules).
  - Decorative blur orbs (`blur-3xl`), floating circles, or glassmorphism over gradients.
  - Gradient text (`bg-clip-text text-transparent`) — use weight, serif/sans voice contrast, and Surgical Crimson (`#C8102E`).
  - Repetitive "centered heading + 3 identical icon boxes" rhythm; vary layout composition per section (asymmetric split, divided blueprint, split-pane clinical console, tabular financial ledger, sticky FAQ, literary pull-quote stage).

## 2. Color Tokens
- **Primary Brand:** Surgical Crimson `#C8102E` (Light) / `#FB7185` (Dark), Deep Oxblood `#620919` (telemetry contrast band)
- **Surfaces:** `--bg-main: #FAF9F6` / `--bg-surface: #FFFFFF` / `--surface-card: #F4F2EC` (Dark: `#090B0E` / `#101318` / `#151921`)
- **Hairlines:** `--border-subtle: #E4E1D8` / `--border-strong: #CBC6B8` (Dark: `#222732` / `#353D4E`)
- **Semantics:** Verified/Eligible Emerald `#047857`, Caution Amber `#B45309`

## 3. Typography & Bilingual Rhythm
- **Type Scale (`@theme inline` in `globals.css`):** Primary body `text-base` = `17px` (`1.65` line height), UI/card copy `text-sm` = `15px` (`1.55`), metadata/caption `text-xs` = `13px` (`1.45`), clearing the 16px ordinary reading floor while maintaining Bangla legibility.
- **Sans (`--font-jakarta`):** Plus Jakarta Sans (clear structural UI, crisp weights 400–800)
- **Editorial Serif (`--font-newsreader`):** Newsreader (display emphasis & verified recovery pull-quotes)
- **Bengali (`--font-hind-siliguri`):** Hind Siliguri (balanced proportions & crisp diacritics at every breakpoint; default for `html[lang="bn"]`)
- **Data / Blood Codes (`--font-jetbrains`):** JetBrains Mono with `tabular-nums` strictly for ASCII blood groups, timestamps, cooldown days, and clinical quantities.

## 4. Accessibility & Interaction Rules
- Minimum interactive target size `44×44px` on touch controls and accessible `focus-visible` crimson rings.
- `prefers-reduced-motion: reduce` disables continuous marquee scrolling and decorative pulses.
- Never rely on color alone (pair badges with explicit text labels and check/x icons).
