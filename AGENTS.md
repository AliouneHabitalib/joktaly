# Architecture rules

- Sign-in is email/password only (Google removed); the public `/auth/callback` route stays as a safe landing that initializes the company and routes the selected plan.
- Define plan prices, quotas and entitlements in PLANS only; derive PRICING and public plan lists from it to prevent conflicting offers. The legacy essentiel key aliases Pro and is never a separate displayed offer.
- Paid plans are effective only until plan_expires_at; use public.effective_plan() in DB rules and treat expired plans as gratuit in app code (keeps quotas consistent).
- Quote/invoice saves and quote→invoice conversion go through DB functions (save_devis, save_facture, convert_devis_to_facture) so numbering is locked and writes are all-or-nothing.
- Stock quantities change only through stock_mouvements (a trigger applies them and refuses negative stock), so history and quantity stay consistent.
- Expense montant_paye is derived from depenses_paiements by trigger (client values ignored on update), so cash-out dates stay exact.
- Keep public FAQ content and structured data in one browser-safe module so visible answers and search metadata stay consistent; public blank downloads reuse the PDF generator without persistence.
- Classify auth events with authCacheAction: preserve cache on token refresh/focus, clear on account changes, and defer dependent reads outside auth callbacks to avoid redundant loads and cross-account cache reuse.
- Load the AI chat interface through DeferredChatWidget only after its first click so rich-text dependencies do not slow initial navigation.
- Landing images are bundled files (not Lovable CDN pointers) because joktaly.com is hosted on Vercel, which cannot serve /__l5e asset URLs.
- Prepare saved-document PDF files when the share dialog opens, then invoke Web Share directly from a click; keep download and WhatsApp-message fallbacks because native file sharing depends on the device.
- Derive public guide article metadata and related links from the shared guide content so search descriptions and visible articles remain consistent.
