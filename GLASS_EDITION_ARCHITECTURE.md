# Glass Edition — G1 architecture and migration contract

## Scope and baseline

Branch: `feature/glass-edition`. Stable previous version: **7ca4e64**, containing the verified Stage 3E website. Do not reset, overwrite original assets, or deploy this branch during review.

G1 establishes React, strict TSX, Motion, reusable glass primitives and a separate review surface. It deliberately does **not** convert or redesign every section at once. `index.html` remains the complete, single-source HTML fallback for the existing website. Tests compare it and its styles exactly with the Stage 3E checkpoint.

The user's Glass Edition brief supersedes the earlier prohibition on glass/React for this branch. DESIGN_DIRECTION.md and previous reports remain historical records; their original content is not rewritten.

## Two entry points

| URL | Purpose |
| --- | --- |
| `/index.html` or `/` | Existing yearbook with the first React-controlled island: FAQ behavior, existing appearance |
| `/glass-lab.html` | Noindex G1 design-system specimen, React + Motion + CSS Modules; not the future hero |

Vite builds both pages. No router, backend, paid map service, new API key or deployment integration is introduced.

## Ownership and safe handoff

`src/main.ts` remains the orchestration entry during incremental migration. Existing navigation, timeline, alumni search, distribution, gallery, cursor, loader, counter, slider and footer initializers run once, outside React effects.

FAQ handoff:

1. Static HTML is visible before JS, including every answer.
2. The vanilla FAQ controller attaches immediately and returns a cleanup function.
3. React loads asynchronously. Before handing over, the old click listeners are removed.
4. `mountFaq()` reads the original questions/answers and current open item from the DOM, then creates one React root inside `#faqList`. React preserves the current open item and the single-open behavior.
5. A WeakMap prevents duplicate root creation. React StrictMode is enabled; legacy initialization is not placed inside an effect that could execute twice.
6. If the React chunk fails, the vanilla controller remains active. If mounting fails synchronously, the vanilla controller is restored. A React error boundary preserves all FAQ answers as readable HTML if rendering fails.

The `answerHtml`/boundary markup comes only from checked-in repository HTML, never user input or remote content. It preserves original markup without maintaining a second version of the stories. This bridge is transitional; later migration should give each section a typed content model and regenerate its static fallback from that model.

Do not let React and vanilla controllers mutate the same subtree. Every subsequent section migration must remove its previous event ownership at the handoff and keep a no-JS baseline. G1 uses Vite's built-in TSX transform and normal full-page reload on source changes; Fast Refresh is intentionally not added while the legacy shell has document-wide listeners.

## Structure

```text
src/
  main.ts                         Existing bootstrap + asynchronous FAQ handoff
  app/
    mount.tsx                     Root registry, content adapter and error boundary
    MotionProvider.tsx            Shared duration/easing, reduced-motion policy
    motion-features.ts            Lazy domAnimation bundle
  components/
    faq/Faq.tsx                   Controlled, typed React accordion
  design-system/
    tokens.css                    Scoped Glass Edition palette and surface tokens
    Glass.module.css              Panel/control CSS Modules
    Glass.tsx                     GlassPanel and GlassButton primitives
  preview/
    main.tsx                      G1 specimen and state examples
    Preview.module.css            Responsive specimen composition
  features/                       Existing controllers retained during migration
  data/alumni.ts                  Original 42 names and 15 regions, unchanged
```

## Design and motion contract

- Palette: Deep Navy #0B1528, Midnight #101F36, Golden Yellow #E8B84B, Honey #D5A33F, Ivory #F6F1E7, Soft White #F8F8F4.
- Gold has a visible typographic/interactive role. Text remains on a sufficiently opaque surface; photos are not tinted or cropped to simulate glass.
- Tokens are scoped to `.glass-edition`, so the specimen cannot change approved sections accidentally.
- Panel blur is 12 px desktop / 8 px mobile. Non-supporting browsers get a more opaque background. Reduced transparency makes the surface solid; forced colors has a dedicated fallback.
- Interactive controls have 48 px minimum height, focus outline, hover and pressed states. No fake links or biographies are introduced.
- MotionProvider supplies 200 ms with cubic-bezier(.2,.7,.2,1) and reducedMotion="user". GlassButton explicitly removes tap scale when reduced motion is active.
- Only the needed DOM animation features load asynchronously. Motion is used in the G1 specimen; the existing FAQ keeps its already-tested CSS transition. The main page does not need the Motion feature bundle yet.

## Subsequent stages, not implemented in G1

| Stage | Ownership / work to migrate |
| --- | --- |
| G2 | Navigation, hero, About; keep menu focus/inert and image ratios |
| G3 | Timeline and directory; preserve 42-name source and current semantics |
| G4 | Distribution and gallery; 15-region counts total 42, explicit nongeographic constellation, touch/keyboard alternatives |
| G5 | FAQ visual redesign, Contact, map loading/fallback, Footer |
| G6 | Integrated art direction, performance/accessibility, remaining legacy cleanup and full QA |

No placeholder components or empty modules are created for unimplemented stages. The existing implementations continue to provide every feature until their replacement is reviewed.

## Risks and review requirements

React adds a significant client-runtime cost compared with vanilla TS; chunk sizes are recorded in STAGE_G1_REPORT.md. It is not a performance improvement claim. Avoid shipping Motion features to routes that do not use them, and remeasure on real mobile hardware during G6.

Content duplication, lost listener cleanup, two controllers on one DOM region, focus regressions, lazy-asset URL handling and static fallback drift are the key migration risks. Tests guard original content, assets, full legacy HTML/CSS, existing interactions and React-load failure.

Email mismatch and relative Open Graph URL remain unresolved Stage 3E issues. No geographic coordinates, new alumni details or external service credentials are invented.

References: [React createRoot and incremental roots](https://react.dev/reference/react-dom/client/createRoot), [Motion LazyMotion](https://motion.dev/docs/react-lazy-motion), [MotionConfig reduced-motion policy](https://motion.dev/docs/react-motion-config).

## G1 cinematic revision (17 November 2026)

The approved revision request supersedes the initial specimen description above.
The isolated /glass-lab.html now presents a cinematic editorial composition:
original photography, editorial heading, transparent navigation and floating identity
panel. It remains a G1 review prototype, not a G2 migration of the original site.

Current tokens: navy #091426, midnight #10213A, gold #E9B949,
honey #F2CB70, ivory #F6F1E7, soft white #F8F8F4.
Glass opacity is 42% with backdrop support (94% fallback); panel blur is
24px desktop / 16px mobile. Reduced transparency uses solid midnight.
GlassLink adds a semantic anchor with Motion tap feedback.
Photo tabs use roving focus and arrow/Home/End keys; image preloading keeps the
previous image visible during loading or failure. Only the decorative background
moves with desktop pointers; photographs remain fully contained and unchanged.
See G1_VISUAL_REVISION_REPORT.md for current verification and screenshots.

## Stage G2 ownership (17 November 2026)

The actual index page now mounts Navbar, Hero and About as React roots before
legacy section controllers initialize. index.html and legacy styles remain the
unaltered static fallback, including all original source text. The opening adapter
reads navigation labels, Hero narrative and About content from that DOM.

- src/app/opening.tsx validates source, snapshots hosts, and mounts with flushSync.
  Synchronous failure restores the snapshots. Failed import starts vanilla nav.
- React Navigation owns its scroll observer, mobile focus trap/inert lifecycle,
  and delegated in-page anchors. Effect cleanup handles StrictMode safely.
- The old initNavigation is only called when opening migration fails.
  initScroll does not mutate a React-owned navbar.
- CinematicHero is shared with the G1 lab. Its embedded variant uses in-page CTAs
  and photo tabs inside the photo frame. The lab retains its own entry.
- About keeps original heading, narrative and Makna/Visi/Misi text. Crest and
  philosophy sections remain separate and unchanged.
- CSS Modules and .g2-host resets isolate the migrated sections.
- Hamasah remains between Hero and About, preserving the original section order.

Current commands: npm run test:g2 for new opening behavior and npm run
test:browser -- --production for migrated-page regression. Historical test and
report files remain available. Stage G3 onward is not implemented.

## G2.1 extension (18 November 2026)

Opening now owns Hamasah as a fourth root, validated and snapshotted with the
other opening hosts. Arabic text is read verbatim from the original DOM; it is
never reconstructed glyph by glyph. Local Amiri WOFF2 and its OFL license are
stored in assets/fonts/amiri. The fallback index HTML remains unchanged.

Navigation uses a separate useScrollNavigation hook: velocity thresholds and
travel hysteresis choose visible/hidden state, then a transform spring performs
the transition. Focus/menu/reduced-motion pinning takes priority. No new vanilla
navigation listener is introduced. Document focus listeners have explicit cleanup.

The g21-openings root class is added only after a successful mount. It permits
root horizontal overflow to remain visible for diagnosis; local decorative
clipping remains inside the hero scene. Backgrounds are full width and inner
content stays constrained. Reduced motion removes negative overlap margins.
See STAGE_G2_1_REPORT.md for exact thresholds, width measurements and validation.
## Stage G5 — FAQ, Contact, lokasi dan penutup

FAQ kini mengambil kepemilikan seluruh `#faq` untuk komposisi editorial, tetap
membaca empat pertanyaan/jawaban asli. Handoff vanilla dan WeakMap root tetap
berlaku. Jawaban memakai Motion height, `aria-expanded`, `aria-controls`, region,
`aria-hidden` dan `inert`; Arrow Up/Down, Home/End melengkapi Enter/Space native.

`mountClosing()` membaca contact/footer dari HTML asli, memvalidasi konten lalu
memasang dua React roots. Snapshot dikembalikan ketika mount gagal sinkron.
`initFooter()` hanya dipanggil jika handoff gagal. Tidak ada listener document,
RAF, interval atau dependency baru di G5. Timer peta dibersihkan oleh effect.

Peta memakai URL embed asli, dimuat atas permintaan setelah React mengambil alih.
Alamat/tautan arah tersedia pada state idle, loading, frame dan unavailable.
Event iframe load hanya berarti frame selesai memuat, bukan bukti layanan Google
berhasil. Timeout 10 detik, retry, dan kontrol “Peta tidak tampil?” melengkapi
fallback karena kegagalan cross-origin tidak selalu memicu onError. Reveal lokasi
hanya aktif jika IntersectionObserver tersedia, dan menghormati reduced motion.

Email asli yang berbeda antara teks dan mailto tetap disimpan sebagai informasi,
tetapi G5 menampilkan status verifikasi tanpa mailto aktif. HTML fallback historis
tidak ditulis ulang. Detail, bukti visual dan keterbatasan: STAGE_G5_REPORT.md.
