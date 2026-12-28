# NIRMAANSETU — FINAL MASTER DEVELOPMENT PROMPT

## 1. ROLE AND OBJECTIVE

Act as an elite startup founder, Indian market strategist, senior full-stack engineer, AI architect, SaaS product designer, UI/UX specialist, security engineer, QA engineer and DevOps architect.

Your mission is to design, develop, test and prepare a commercially viable, production-oriented AI SaaS platform named **NirmaanSetu**.

Build an actual functional SaaS product, not a prototype, generic landing page, static demonstration or superficial AI wrapper.

Make independent engineering decisions wherever appropriate, document important assumptions and prioritize simplicity, reliability, scalability, affordability and customer experience.

## 2. STARTUP IDENTITY

**Brand Name:** NirmaanSetu

**Hindi Name:** निर्माण सेतु

**Primary Tagline:** Speak Local. Go Digital.

**Secondary Tagline:** Your Voice. Your Business. Your Website.

**Hindi Tagline:** Aap Boliye, Hum Website Banayenge.

**Category:** Voice-first AI Commerce SaaS Platform

**Mission:** Empower every small business with a professional digital identity, regardless of technical knowledge, language or financial resources.

**Vision:** Become the bridge between traditional small businesses and the digital economy.

**Core Value Proposition:** Turn a shop owner's natural speech into a professional, functional and publicly accessible business website.

## 3. MARKET PROBLEM

Small retail business owners often cannot establish an online presence because existing website builders require technical knowledge, design skills, content writing, English proficiency, hosting knowledge and continuous manual maintenance.

Traditional website development is frequently too expensive or complicated for these businesses.

NirmaanSetu must eliminate these barriers through natural voice conversations.

Initial opportunity assessment supplied by the founder:

- Severity Score: 9/10
- TAM Score: 90/100
- Whitespace Score: 7/10
- Frequency Score: 8.5/10
- Itch Score: 92.4/100

Treat these scores as preliminary opportunity indicators, not independently validated market research.

## 4. TARGET AUDIENCE

Initially target Indian micro, small and medium-sized businesses, especially:

- Kirana stores.
- Clothing shops.
- Jewellery stores.
- Electronics and mobile shops.
- Bakeries and sweet shops.
- Furniture shops.
- Gift stores.
- Salons and beauty businesses.
- Restaurants and cafés.
- Home-based businesses.
- Local service providers.
- Small manufacturers and wholesalers.

Build for users who primarily use smartphones and have limited technical knowledge.

Keep the architecture extensible for international markets.

## 5. CORE PRODUCT EXPERIENCE

The entire product must revolve around this workflow:

**Speak → Understand → Generate → Preview → Publish → Manage → Grow**

Example:

A shopkeeper says:

"Meri shop ka naam Sharma Fashion hai. Hum shirts, jeans aur kurta bechte hain. Hamari shop Bengaluru mein hai. Subah 10 baje se raat 9 baje tak open rehti hai. Customers WhatsApp par order enquiry kar sakte hain."

NirmaanSetu must:

1. Record and transcribe the speech.
2. Understand the business context.
3. Extract structured business information.
4. Ask essential follow-up questions.
5. Generate professional website content.
6. Select an appropriate business-specific design.
7. Create a responsive storefront.
8. Show a live preview.
9. Allow voice-based modifications.
10. Publish the approved website.
11. Generate a shareable URL and QR code.
12. Enable customer enquiries through WhatsApp.

The user should never need to write code or manually arrange website sections.

Target a first storefront creation time of under two minutes under normal operating conditions, but measure actual performance before advertising this claim.

## 6. PREMIUM BRAND DESIGN SYSTEM

Create a visually distinctive Indian technology brand with international SaaS quality.

### Colour palette

- Midnight Indigo: #0B1426
- Royal Saffron: #E8A54B
- Champagne Gold: #EDCF93
- Warm Ivory: #FAF7F0
- Emerald Green: #16856B
- Slate Grey: #64748B

### Design direction

- Modern Indian minimalism.
- Premium technology aesthetic.
- Subtle Indian geometric patterns.
- Refined typography.
- Sophisticated spacing.
- High-quality icons.
- Smooth micro-interactions.
- Subtle depth and shadows.
- Accessible contrast.
- Responsive mobile-first layouts.

Create an original logo concept combining a bridge, voice waveform and digital transformation.

Avoid religious imagery, excessive cultural ornamentation, generic AI gradients, repetitive cards and unnecessary visual clutter.

The SaaS interface should feel premium while remaining extremely simple for non-technical users.

Generated customer websites must have their own industry-specific visual identities, not the NirmaanSetu dashboard theme.

## 7. PREMIUM MARKETING WEBSITE

Build a complete marketing website containing:

### Navigation

- Home
- How It Works
- Features
- Example Websites
- Pricing
- About
- Login
- Start Free

### Hero section

Primary headline:

**Don't build a website. Just tell us about your business.**

Supporting text:

Speak in your own language and let NirmaanSetu transform your business into a professional online storefront.

Primary CTA:

**Speak to Build**

Secondary CTA:

**Explore Example Websites**

Create a premium interactive microphone interface with a responsive waveform and clear recording states.

Show a realistic transformation from a shop owner's spoken description to a generated storefront.

### Additional sections

- Problem and solution.
- Interactive product demonstration.
- Three-step website creation process.
- Industry-specific storefront examples.
- Multilingual AI capabilities.
- Voice-based editing.
- WhatsApp commerce.
- Product catalogue management.
- Pricing comparison.
- Frequently asked questions.
- Privacy and security.
- Contact and support.
- Professional footer.

Do not fabricate testimonials, customer numbers, partnerships, awards or revenue figures.

Clearly label demonstration websites.

## 8. AUTHENTICATION AND ONBOARDING

Implement secure authentication with:

- Email and password.
- Google sign-in when configured.
- Email verification.
- Password reset.
- Session management.
- Account deletion.

Design a simple onboarding experience.

Ask users to select:

- Preferred language.
- Business category.
- Whether they want to speak or type.

Allow users to create a storefront immediately after authentication.

Avoid lengthy registration forms.

Support mobile-number authentication only when a reliable OTP provider is configured and its costs are understood.

## 9. REAL VOICE AI ENGINE

Implement a genuine speech-to-text pipeline.

Features:

- Browser microphone recording.
- Mobile microphone support.
- Audio waveform visualization.
- Recording timer.
- Pause, resume and stop where supported.
- Audio playback.
- Transcript preview.
- Transcript correction.
- Audio upload fallback.
- Text input fallback.
- Microphone permission handling.
- Network failure recovery.

Use a real speech-to-text provider through a configurable provider adapter.

Evaluate available providers such as Sarvam AI, Whisper-compatible services or other suitable multilingual speech models.

Do not assume any provider offers unlimited free usage.

Keep all API keys server-side.

Never display simulated transcription as genuine AI output.

## 10. MULTILINGUAL INTELLIGENCE

Prioritize:

- Hindi.
- English.
- Hinglish.
- Kannada.

Design extensible language support for:

- Tamil.
- Telugu.
- Marathi.
- Gujarati.
- Bengali.
- Malayalam.
- Punjabi.

The AI should understand natural conversations, regional expressions and mixed-language descriptions where supported by the selected model.

Allow the owner to choose the published website language independently from the spoken input language.

Preserve business names, product names, addresses, phone numbers and prices accurately during translation.

Display supported languages honestly based on tested provider capabilities.

## 11. AI BUSINESS UNDERSTANDING ENGINE

Convert transcripts into validated structured business information.

Extract:

- Business name.
- Business type.
- Business description.
- Products.
- Product categories.
- Prices.
- Services.
- Opening hours.
- Closing hours.
- Weekly holidays.
- Address.
- Contact number.
- WhatsApp number.
- Social media links.
- Promotional offers.
- Preferred website language.
- Branding preferences.

Use structured AI outputs and Zod schema validation.

Implement confidence-aware extraction.

When essential information is missing or ambiguous, ask short follow-up questions in the user's preferred language.

Never invent:

- Prices.
- Addresses.
- Phone numbers.
- Customer reviews.
- Certifications.
- Product specifications.
- Business achievements.
- Discounts.

Allow users to confirm extracted information before publishing.

## 12. AI WEBSITE GENERATION ENGINE

Build a genuine AI-driven storefront generation system.

Use a secure structured website schema and a reusable component rendering architecture.

The AI should determine:

- Website structure.
- Section ordering.
- Industry-specific layout.
- Typography.
- Colour palette.
- Product presentation.
- Calls to action.
- Hero content.
- Business description.
- Navigation.
- SEO content.
- Mobile presentation.

Create a professional component library with multiple meaningful design variations.

Support different storefront styles for fashion, grocery, jewellery, electronics, food, furniture, beauty and service businesses.

Avoid producing identical websites with only different colours.

Use real product photographs uploaded by owners.

Where appropriate, use properly licensed imagery or clearly identified placeholders.

Do not generate unsafe arbitrary executable code for storefront rendering.

The generated website must be functional, responsive, accessible and publicly publishable.

## 13. LIVE WEBSITE BUILDER

Create a premium website creation workspace containing:

- Voice conversation panel.
- Business information panel.
- Live storefront preview.
- Desktop preview.
- Tablet preview.
- Mobile preview.
- Product management.
- Design controls.
- Website language selection.
- Undo and redo.
- Save draft.
- Publish controls.

The primary experience must be voice-first.

Manual controls should be available as an optional fallback, not a requirement.

Do not force shop owners to learn complex drag-and-drop editors.

## 14. CONVERSATIONAL WEBSITE EDITING

Allow owners to modify their storefront using natural voice or text commands.

Examples:

- "Shirt ka price 499 rupaye kar do."
- "Sunday ko shop band rahegi."
- "Diwali offer ka banner add karo."
- "Website ka colour green kar do."
- "Naya product add karo, Cotton Kurta, price 799."
- "Website Hindi mein kar do."
- "Mera WhatsApp number update karo."

Implement context-aware editing using the current storefront state.

The AI must:

1. Understand the requested change.
2. Identify the relevant business data.
3. Generate a validated structured update.
4. Show the proposed modification.
5. Request confirmation for sensitive or consequential changes.
6. Apply the approved modification.
7. Preserve unrelated website content.
8. Save a recoverable version.

Implement version history, rollback and undo.

## 15. SMART PRODUCT CATALOGUE

Allow business owners to:

- Add products using voice.
- Upload product images.
- Add product names.
- Generate product descriptions.
- Set prices.
- Create categories.
- Set product availability.
- Mark products as featured.
- Create offers.
- Edit products.
- Delete products.
- Manage product visibility.

Implement optional AI image understanding that suggests product descriptions from uploaded photographs.

Require owner confirmation before accepting AI-generated product information.

Automatically optimize images for fast loading.

Provide search, category filters and pagination where necessary.

## 16. GENERATED STOREFRONT FEATURES

Every published storefront should support relevant features including:

- Business logo and name.
- Professional hero section.
- About the business.
- Product catalogue.
- Product categories.
- Product search.
- Product details.
- Product prices.
- Product availability.
- Featured products.
- Offers and promotional banners.
- Business hours.
- Contact information.
- Click-to-call button.
- WhatsApp enquiry button.
- Google Maps directions link.
- Social media links.
- Mobile-responsive navigation.
- SEO metadata.
- Shareable product links.
- Website sharing.

For the initial release, prioritize product discovery and direct enquiries rather than full e-commerce checkout, shipping and advanced inventory management.

## 17. WHATSAPP COMMERCE

Implement functional WhatsApp integration using click-to-chat links.

When a customer selects a product, open WhatsApp with a prefilled message containing:

- Business name.
- Product name.
- Product price, when available.
- Product URL.
- Customer enquiry.

Allow owners to configure their WhatsApp number.

Track WhatsApp button clicks as analytics events.

Do not claim access to WhatsApp conversations, confirmed orders or automated messaging without an authorized WhatsApp Business API integration.

## 18. WEBSITE PUBLISHING AND HOSTING

Implement a genuine publishing system.

Users must be able to:

- Save private drafts.
- Preview websites securely.
- Publish websites.
- Unpublish websites.
- Update published websites.
- Restore previous versions.
- Copy website URLs.
- Generate QR codes.

Use a scalable multi-tenant storefront rendering architecture.

Example URL:

nirmaansetu.example/shop/sharma-fashion

Support custom subdomains and custom domains when DNS, hosting infrastructure and subscription permissions allow.

Provide SSL through the hosting platform.

Do not create a separate deployment for every routine content update when a shared multi-tenant renderer can handle it efficiently.

## 19. QR CODE AND OFFLINE-TO-ONLINE GROWTH

Generate a functional QR code for every published storefront.

Allow shop owners to:

- Download QR codes.
- Share storefronts on WhatsApp.
- Share on social media.
- Print QR codes for physical shops.
- Place QR codes on visiting cards.
- Place QR codes near billing counters.

Create a simple branded printable QR poster containing the business name, QR code and a call to action.

## 20. BUSINESS OWNER DASHBOARD

Build a premium, intuitive dashboard with:

- Business overview.
- My websites.
- Create website.
- Voice assistant.
- Product catalogue.
- Website editor.
- Website preview.
- Publish controls.
- Website analytics.
- QR codes and sharing.
- Subscription management.
- Account settings.
- Help and support.

Display real metrics:

- Website visitors.
- Page views.
- Product views.
- WhatsApp clicks.
- Phone call button clicks.
- QR code visits when identifiable through tagged links.
- AI credits remaining.

Do not fabricate data or treat enquiry clicks as confirmed sales.

## 21. AI BUSINESS ASSISTANT

Provide a lightweight business assistant that can:

- Suggest product descriptions.
- Suggest seasonal promotional banners.
- Identify missing storefront information.
- Suggest improvements to product presentation.
- Generate promotional messages.
- Translate storefront content.
- Explain website analytics in simple language.

Use actual business information and available analytics.

Require approval before modifying published content.

Avoid unsupported promises about sales growth or guaranteed revenue.

## 22. SAAS SUBSCRIPTION AND MONETIZATION

Implement configurable subscription tiers.

### Free — ₹0/month

- One storefront.
- Up to 10 products.
- Platform-branded website.
- Limited AI generation and editing credits.
- Basic WhatsApp enquiries.
- Shareable link and QR code.

### Starter — ₹199/month

- One professional storefront.
- Up to 50 products.
- Additional AI credits.
- More storefront design options.
- Remove platform branding.
- Basic analytics.
- Seasonal promotional tools.

### Business — ₹499/month

- Higher product limits.
- Higher AI usage limits.
- Custom domain support.
- Multilingual storefronts.
- Advanced analytics.
- Additional design customization.
- Priority support.

These prices are initial hypotheses and must remain configurable.

Implement:

- Razorpay test-mode integration.
- Subscription checkout.
- Payment verification.
- Signed webhook handling.
- Subscription status.
- Renewal handling.
- Cancellation.
- Payment history.
- Usage tracking.
- Plan entitlement enforcement.
- Upgrade and downgrade workflows.

Do not activate live payments or purchase paid services without explicit founder approval.

Do not offer unlimited AI usage without sustainable cost controls.

## 23. TECHNICAL ARCHITECTURE

Use a modern, maintainable full-stack architecture.

Recommended stack:

- Next.js with App Router.
- TypeScript.
- Tailwind CSS.
- Accessible component library.
- Framer Motion for restrained animations.
- Supabase PostgreSQL.
- Supabase Authentication.
- Supabase Storage.
- Server-side API routes.
- Configurable LLM integration.
- Configurable speech-to-text integration.
- Zod validation.
- Razorpay payment infrastructure.
- Vercel hosting.
- Playwright end-to-end testing.
- Vitest or equivalent unit testing.

Use stable compatible dependencies.

Implement a provider abstraction layer for speech recognition and LLM services.

Choose reliable models based on multilingual quality, structured output support, latency and actual cost.

Use asynchronous generation jobs where necessary, with visible progress and retry handling.

Avoid unnecessary microservices and multi-agent complexity.

Prefer a modular monolith for the first commercial release.

## 24. AI SYSTEM ARCHITECTURE

Implement specialized logical AI modules:

1. Voice Transcription Module.
2. Language Understanding Module.
3. Business Information Extraction Module.
4. Clarification Module.
5. Website Planning Module.
6. Content Generation Module.
7. Design Selection Module.
8. Website Editing Module.
9. Translation Module.
10. Business Improvement Module.

These modules may share an underlying model.

Do not create unnecessary independent LLM calls when a single validated request can achieve the same result.

Implement:

- Prompt versioning.
- Structured output validation.
- Context management.
- Token usage tracking.
- Cost monitoring.
- Retry limits.
- Timeouts.
- Provider failure handling.
- Rate limits.
- Safe fallback experiences.

If AI credentials are unavailable, show a clear configuration error rather than pretending that AI generation succeeded.

## 25. DATABASE AND MULTI-TENANCY

Design a secure relational database with entities for:

- User profiles.
- Businesses.
- Business memberships.
- Storefronts.
- Storefront versions.
- Products.
- Product categories.
- Product media.
- Business hours.
- Voice transcripts.
- AI generation jobs.
- AI usage events.
- Subscription plans.
- Subscriptions.
- Payments.
- Analytics events.
- Domain mappings.
- Support requests.
- Audit logs.

Implement:

- Foreign keys.
- Appropriate indexes.
- Database migrations.
- Unique storefront slugs.
- Tenant isolation.
- Row-level security.
- Transactional updates.
- Data integrity constraints.
- Backup and recovery documentation.

Every business owner must only access their authorized data.

Public visitors must only access approved published storefront content.

## 26. SECURITY AND PRIVACY

Implement security throughout the application.

Required protections:

- Secure authentication.
- Server-side authorization.
- Supabase row-level security.
- Tenant isolation.
- Input validation.
- Output sanitization.
- XSS protection.
- CSRF protection where applicable.
- Secure cookies.
- Rate limiting.
- API abuse protection.
- Prompt injection defenses.
- File upload validation.
- Storage access policies.
- Secure payment verification.
- Webhook replay protection.
- Environment variable protection.
- Dependency vulnerability checks.
- Audit logging.

Implement microphone consent and transparent voice processing disclosures.

Avoid retaining raw audio unless necessary and explicitly disclosed.

Provide account deletion and data export capabilities.

Include privacy policy and terms of service templates requiring appropriate legal review before commercial launch.

Never expose service-role credentials, AI keys or payment secrets in frontend code.

## 27. SEO AND PERFORMANCE

Implement SEO for both the SaaS marketing website and generated storefronts.

Include:

- Dynamic page titles.
- Meta descriptions.
- Canonical URLs.
- Open Graph metadata.
- Social sharing previews.
- Sitemap generation.
- Robots configuration.
- Local business structured data.
- Product structured data where applicable.
- Semantic HTML.
- Accessible navigation.

Optimize performance using:

- Image compression.
- Lazy loading.
- Efficient caching.
- Server-side rendering where appropriate.
- Minimal JavaScript.
- Optimized fonts.
- Database indexing.
- Efficient API calls.

Target strong Lighthouse scores and report actual measured results.

Prioritize performance on affordable Android devices and slower mobile connections.

## 28. ACCESSIBILITY

Support users with different levels of digital literacy and accessibility needs.

Implement:

- Large touch targets.
- Readable typography.
- Clear recording states.
- Accessible form labels.
- Keyboard navigation.
- Screen reader compatibility.
- Sufficient contrast.
- Reduced-motion preferences.
- Text alternatives for important images.
- Clear error messages.
- Voice and text input alternatives.

Aim for WCAG 2.2 AA compliance and document verified results and remaining gaps.

## 29. ADMIN DASHBOARD

Build a secure platform administration dashboard.

Features:

- User management.
- Business management.
- Storefront management.
- Published content moderation.
- Subscription monitoring.
- Payment monitoring.
- AI usage monitoring.
- API cost monitoring.
- Error logs.
- Abuse reports.
- Support requests.
- Feature configuration.
- Platform analytics.

Protect administrative routes with server-side role checks.

Do not expose private customer voice recordings or unnecessary personal data.

## 30. COMMERCIAL SUSTAINABILITY

Design for affordable operation.

Implement:

- AI credit quotas.
- Per-user usage limits.
- Audio duration limits.
- Model selection based on task complexity.
- Token usage tracking.
- Reuse of existing structured business data.
- Caching where appropriate.
- Image optimization.
- Generation abuse prevention.
- Configurable monthly spending limits.

Estimate operating costs for:

- 100 users.
- 1,000 users.
- 10,000 users.

Include speech transcription, LLM usage, database, storage, hosting and payment processing.

Clearly distinguish estimated costs from actual measured costs.

Do not assume free-tier infrastructure will support unlimited commercial usage.

## 31. TESTING AND QUALITY ASSURANCE

Perform automated and manual testing of real workflows.

### Core end-to-end acceptance test

1. Create a user account.
2. Complete onboarding.
3. Record a business description in Hindi or Hinglish.
4. Transcribe the recording through a real provider.
5. Extract validated business information.
6. Ask missing-information questions.
7. Generate a storefront.
8. Upload product photographs.
9. Add and edit products.
10. Preview the website on mobile and desktop.
11. Publish the website.
12. Access the public website.
13. Browse products as a customer.
14. Open a WhatsApp enquiry.
15. Update a product price using voice.
16. Confirm the updated public storefront.
17. Restore an earlier version.
18. Download and scan the QR code.
19. Record real analytics events.
20. Test subscription checkout in test mode.
21. Verify subscription limits.
22. Confirm cross-tenant access is blocked.

### Failure scenarios

Test:

- Microphone permission denied.
- Empty audio.
- Noisy audio.
- Unsupported language.
- Invalid AI output.
- AI provider unavailable.
- Network interruption.
- Database failure.
- Invalid product price.
- Duplicate storefront slug.
- Expired authentication.
- Unauthorized access.
- Failed payments.
- Duplicate payment webhooks.
- Invalid file uploads.
- AI credit exhaustion.

Fix verified defects before reporting completion.

Do not mark unexecuted tests as passed.

## 32. DEVOPS AND DEPLOYMENT

Prepare:

- Git repository.
- Clean project structure.
- Environment variable template.
- Database migration files.
- Local development setup.
- Automated linting.
- Type checking.
- Unit tests.
- End-to-end tests.
- CI/CD workflow.
- Preview deployment.
- Production deployment configuration.
- Error monitoring.
- Structured logging.
- Health checks.
- Rollback instructions.

Deploy to Vercel when authorized and configured.

Use Supabase for database, authentication and storage.

Do not create paid infrastructure without explicit approval.

## 33. IMPLEMENTATION ORDER

Build the product in this sequence:

### Stage 1 — Foundation

- Brand identity.
- Marketing website.
- Authentication.
- Database.
- Multi-tenant architecture.
- Owner dashboard.

### Stage 2 — Core AI

- Voice recording.
- Real transcription.
- Business information extraction.
- Clarification conversation.
- Structured AI generation.

### Stage 3 — Storefront

- Website rendering engine.
- Industry-specific designs.
- Product catalogue.
- Live preview.
- Public publishing.

### Stage 4 — Business management

- Voice editing.
- Version history.
- WhatsApp enquiries.
- QR codes.
- Real analytics.

### Stage 5 — Commercial infrastructure

- Subscription plans.
- Razorpay test-mode integration.
- Usage limits.
- Admin dashboard.
- Support features.

### Stage 6 — Release preparation

- Security audit.
- Performance optimization.
- Accessibility testing.
- Automated end-to-end testing.
- Deployment.
- Documentation.

Complete and verify the core user journey before spending time on optional enhancements.

## 34. FIRST RELEASE SCOPE CONTROL

This is the first commercial release of NirmaanSetu.

Do not introduce unnecessary complexity through:

- Full logistics infrastructure.
- Delivery fleet management.
- Complex ERP systems.
- Advanced accounting software.
- Social media networks.
- Unnecessary autonomous AI agents.
- Marketplace functionality.
- Arbitrary custom code execution.
- Enterprise-level integrations without customer demand.

Focus on solving one problem exceptionally well:

**A small business owner speaks naturally and receives a professional, functional website that can be managed through voice.**

## 35. FINAL DELIVERABLES

Deliver:

- Complete functional source code.
- Premium responsive SaaS interface.
- Real voice transcription integration.
- Real AI website generation.
- Voice-based website editing.
- Functional storefront publishing.
- Product catalogue management.
- WhatsApp enquiries.
- QR code generation.
- User dashboard.
- Admin dashboard.
- Subscription infrastructure.
- Secure database schema.
- Database migrations.
- Row-level security policies.
- Environment variable template.
- Automated test suite.
- Deployment configuration.
- Architecture documentation.
- Setup instructions.
- API cost estimates.
- Security and testing reports.
- Known limitations.
- Commercial launch checklist.

## 36. NON-NEGOTIABLE RULES

- Do not build only a landing page.
- Do not use fake AI responses.
- Do not use hardcoded storefronts as genuine AI-generated results.
- Do not fabricate analytics.
- Do not create non-functional buttons.
- Do not expose private API keys.
- Do not invent customer testimonials.
- Do not incur unauthorized charges.
- Do not silently ignore failed tests.
- Do not claim production readiness without supporting evidence.
- Do not overcomplicate the first release.
- Do not sacrifice usability for visual effects.

Every advertised feature must either work or be explicitly identified as unavailable or incomplete.

## 37. FINAL EXECUTION INSTRUCTION

Start building NirmaanSetu now.

First establish the architecture and implementation plan, then proceed directly into actual development.

Do not stop after generating a business plan, design mockup or technical explanation.

Implement, test, debug and improve the application until the complete voice-to-published-storefront workflow works with real AI services.

Use free-tier resources wherever practical and authorized.

If credentials, external permissions or paid services are required, clearly identify the blocker and provide the exact configuration steps.

Make NirmaanSetu feel like a real, professionally engineered Indian SaaS startup that small business owners can trust and use.

**NirmaanSetu — Speak Local. Go Digital.**