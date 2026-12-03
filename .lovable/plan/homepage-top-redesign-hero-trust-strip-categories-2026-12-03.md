# Homepage top redesign (hero, trust strip, categories)

Only the top of the homepage changes. Everything below the categories (featured workers, jobs, recent workers, how it works, trust & safety, worker banner), all other pages, forms, search, shortlist, admin and payments stay as they are. No database changes, nothing published.

## 1. Hero
- Full width, deep forest green with a soft gold accent line; white text.
- Headline: "Real Workers. Reviewed Profiles. Trusted Connections."
- Text: "Find reliable domestic workers or discover genuine employment opportunities across Zimbabwe."
- Buttons: FIND WORKERS → worker search; FIND EMPLOYMENT → worker registration page (the jobs page has no vacancies yet, so registration is the useful next step; I can point it at the jobs page instead if you prefer).
- Background photo slot with separate desktop and phone versions. Until you upload a licensed photo it shows an elegant green gradient. When a stock photo is set, a small "Illustrative photo" caption appears in the corner. A dark green overlay keeps the text readable on any photo.
- The existing search box stays directly under the hero so visitors can still search straight away.
- The current "approved profiles" and "towns" number tiles are removed from this area (real counts are under 10 today, and the rules say to hide them).

## 2. Trust strip
Three items with icons, on white: "Reviewed Profiles", "Admin-approved listings", "WhatsApp support" (the WhatsApp item opens your support WhatsApp). Replaces the current numbers strip.

## 3. Categories
Six rounded cards: Maid, Nanny, Cook, Gardener, Caregiver, Housekeeper. Each has a gradient image slot (ready for your licensed photos) and opens the worker search filtered to that category.
- The app has one combined "Maid / Housekeeper" category, so both Maid and Housekeeper cards open that same filter.
- A "See all categories" link keeps House Assistant, House Manager and Other reachable.
- Grid: 2 columns on a 390px phone, 3 on tablet and desktop.

## 4. Look and feel
- Forest green, white and gold applied to the header so navigation matches; links and menu unchanged.
- Rounded cards, gentle lift on hover, soft fade-in on scroll, all switched off for people who reduce motion.
- Checked at 390px and desktop in the browser before I report back.

## Technical details
- New tokens in src/styles.css: --forest, --forest-deep, --gradient-hero, --gradient-slot; primary green shifted toward forest. No animation library; CSS keyframes + IntersectionObserver with prefers-reduced-motion guard.
- New src/components/site/image-slot.tsx: takes optional desktop/mobile WebP src, width/height, alt, stock flag; renders <picture> with explicit dimensions (hero eager + fetchpriority high, others loading="lazy"), else gradient. Photo paths configured in one file src/lib/site-images.ts (empty for now) so uploads are a one-line change.
- Edits: src/routes/index.tsx (hero, trust strip, categories), header.tsx colour tweaks only.
