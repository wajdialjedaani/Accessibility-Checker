# WCAG Alignment Evaluation

Evaluation of every rule in `src/guidelineChecks.ts` against **WCAG 2.2** (W3C Recommendation, Oct 2023).
Target conformance assumed: **Level AA**, the level referenced by most legal and procurement standards. WCAG 2.2 AA is a
superset of 2.1 AA, except that 4.1.1 Parsing was removed.

Companion workbook: [`WCAG-2.2-Criteria-Examples.xlsx`](WCAG-2.2-Criteria-Examples.xlsx) has a failing and a passing
HTML example for every rule. Each example has been run through the checker.

Status key: ✅ aligned · ⚠️ aligned but heuristic or limited · ℹ️ not a WCAG requirement (no code, best practice)

---

## 1. Summary

| | Before | Now |
|---|---|---|
| Success criteria covered | 12 | **24** (17 Level A, 7 Level AA) |
| Rules mapped to a WCAG criterion | 35 | **61** |
| Rules with a wrong or obsolete criterion | 13 | **0** |
| Non-WCAG rules (code `""`, best practice) | 19 | 22 |

What changed:

- **Remapped to the correct WCAG 2.2 criterion:** 10 rules (see §3).
- **Moved to best practice (no code)** because no WCAG criterion requires them: more than one `<h1>`, `alt` on a
  non-image input, and `<font>`.
- **Added 22 rules (26 checks)** for criteria that can be detected from static HTML (see §4).

---

## 2. Cross-cutting issues still open

| # | Issue | Recommendation |
|---|-------|----------------|
| X1 | ~~Advisory original rules were `Error`.~~ **Resolved:** table caption, heading skip and the three multiple-label rules are now `Warning`, consistent with the heuristic rules. `Error` = definite failure; `Warning` = advisory or needs manual review. | — |
| X2 | No conformance level (A/AA) is stored per rule, so the report can't filter "AA only". | Add `sc` and `level` metadata per rule (a rule registry). |
| X3 | Non-WCAG rules (code `""`) appear as editor diagnostics but are excluded from report tallies. | Report them in an explicit "Best practice" bucket. |
| X4 | Rule settings are keyed by free-text names with inconsistent punctuation. | Generate settings, schema and docs from one rule registry. |
| X5 | `<s>`, `<u>`, `<menu>` and `<embed>` are reported as "deprecated", but they are valid HTML5. | Remove those four rules or reword them. |
| X6 | Rules that read styles only see inline `style` attributes (1.4.3, 2.5.8, `aria-hidden` visibility). | Inherent to static analysis; documented in rule messages. |

---

## 3. Original rules

| Rule (function) | WCAG 2.2 code | Status | Notes |
|---|---|---|---|
| `img` missing `alt` (CheckImageTags) | 1.1.1 | ✅ | `alt=""` (decorative) is accepted. |
| Image-only link without alt (CheckImageAnchorTags) | 1.1.1 | ✅ | Fires only when the link has no other accessible name. |
| `alt` on non-image `input` (CheckInputAlt) | — | ℹ️ | *Was 1.1.1.* HTML validity, not WCAG. |
| `<html>` missing `lang` (CheckHTMLTags) | 3.1.1 | ✅ | |
| Invalid page `lang` (CheckLangRecognize) | 3.1.1 | ✅ | Accepts BCP 47 tags (`en-US`, `zh-Hant`), case-insensitive. |
| `<a>` without `href` (CheckATags) | 2.1.1 | ✅ | *Was 1.3.1.* An `<a>` without `href` can't be reached with the keyboard. |
| Link has no text (CheckAnchorText) | 2.4.4 | ✅ | Uses the accessible name: nested text, `aria-label`, image alt. |
| Empty heading (CheckHeading) | 2.4.6 | ✅ | |
| `<head>` has no `<title>` (CheckTitleTags) | 2.4.2 | ✅ | |
| Empty `<title>` (CheckTitleText) | 2.4.2 | ✅ | |
| Table without `<caption>` (CheckTableTags) | 1.3.1 | ⚠️ | *Was 2.4.6.* Advisory technique H39; layout tables don't need captions. Now a `Warning`. |
| More than one `<h1>` (CheckOneH1Tag) | — | ℹ️ | *Was 2.4.6.* Not required by WCAG. |
| Heading levels skipped (CheckHeadingOrder) | 1.3.1 | ⚠️ | *Was 2.4.6.* Advisory technique G141. Logic rewritten: it was inverted and produced duplicates. Now a `Warning`. |
| `<video>`/`<audio>` without `controls` (CheckVideoAndAudioTags) | 1.4.2 | ⚠️ | *Was 2.1.1.* Strictly only autoplaying audio longer than 3 seconds fails 1.4.2. |
| Empty `<button>` (CheckButtons) | 4.1.2 | ✅ | *Was 2.4.4* (2.4.4 is link purpose). |
| `input[type=button]` without `value` (CheckInputButtons) | 4.1.2 | ✅ | *Was 2.4.4.* Submit/reset inputs get default names and are no longer flagged. |
| Input / select / textarea without label | 1.3.1 | ✅ | Recognises implicit labels, `aria-label`/`labelledby` and `title`. |
| Input / select / textarea with more than one label | 3.3.2 | ⚠️ | *Input rule was 3.2.2.* Best practice; all three rules now use the same code. Now `Warning`s. |
| Empty `<label>` (CheckLabel) | 3.3.2 | ✅ | *Was 1.3.1.* |
| Duplicate `id` (CheckID) | 4.1.2 | ⚠️ | *Was 4.1.1, removed in WCAG 2.2.* Strictly a failure only when the ID is referenced. |
| Mouse handlers without keyboard equivalents | 2.1.1 | ⚠️ | F54; only sees inline handlers. |
| Radios not grouped in `fieldset`/`legend` (CheckFormTags) | 1.3.1 | ⚠️ | Advisory technique H71; only sees radios inside `<p>` children of `<form>`. |
| `<marquee>` / `<blink>` | 2.2.2 | ✅ | |
| Meta refresh with a delay | 2.2.1 | ✅ | Immediate redirects (`content="0; url=…"`) are allowed. |
| Broken `aria-labelledby`/`aria-describedby` | 4.1.2 | ✅ | Handles space-separated ID lists. |
| `role="menu"` without menu items (CheckAriaMenu) | 1.3.1 | ✅ | *Was 4.1.2.* Required owned elements fall under 1.3.1. |
| Empty `<th>` (CheckTableHeaders) | 1.3.1 | ✅ | |
| Obsolete tags (`acronym`, `applet`, `basefont`, `big`, `center`, `dir`, `font`, `frame`, `frameset`, `isindex`, `noframes`, `plaintext`, `strike`, `tt`) | — | ℹ️ | `<font>` was 1.4.4. |
| `<s>`, `<u>`, `<menu>`, `<embed>`, `<b>`, `<i>` | — | ℹ️ | Valid HTML5; see X5. |

---

## 4. Rules added for WCAG 2.2

All of these can be detected from static HTML. ⚠️ = heuristic, reported as a `Warning`.

| SC | Level | Rule (function) | Severity | Limits |
|---|---|---|---|---|
| 1.1.1 | A | `input[type=image]`, `<area href>`, `<object>`, `role="img"` without a text alternative (CheckNonTextAlternatives) | Error | |
| 1.2.2 | A | `<video>` without a `captions`/`subtitles` track (CheckVideoCaptions) | ⚠️ Warning | Burned-in captions can't be detected; muted videos are skipped. |
| 1.3.1 | A | `<li>` outside `ul`/`ol`/`menu`/`role="list"`; `<dt>`/`<dd>` outside `<dl>` (CheckListStructure) | Error | |
| 1.3.5 | AA | Invalid `autocomplete` token, per the HTML autofill grammar (CheckAutocomplete) | Error | |
| 1.4.3 | AA | Text contrast below 4.5:1, or 3:1 for large text (CheckInlineContrast) | Error | Only when both colours are set inline on the element. |
| 1.4.4 | AA | Viewport with `user-scalable=no` or `maximum-scale` < 2 (CheckViewportZoom) | Error | |
| 2.1.1 | A | `onclick` on an element that can't be focused or has no key handler (CheckClickHandlerKeyboard) | Error | Inline handlers only. |
| 2.1.1 | A | Interactive ARIA role on an element that can't be focused (CheckInteractiveRoleFocusable) | Error | Skipped inside `aria-activedescendant` widgets. |
| 2.4.1 | A | Page with links but no landmarks, headings or skip link (CheckBypassBlocks) | ⚠️ Warning | |
| 2.4.3 | A | `tabindex` greater than 0 (CheckPositiveTabindex) | ⚠️ Warning | |
| 2.5.3 | A | `aria-label` that doesn't contain the visible text (CheckLabelInName) | ⚠️ Warning | Symbol-only text (e.g. "×") is skipped. |
| 2.5.8 | AA | Target smaller than 24×24 px (CheckInlineTargetSize) | ⚠️ Warning | Inline sizes only; the spacing exception can't be evaluated. |
| 3.1.2 | AA | Invalid `lang` on an element inside the page (CheckLangOfParts) | Error | |
| 3.2.1 | A | `onfocus` that submits a form, navigates, or opens a window (CheckOnFocusContextChange) | ⚠️ Warning | Pattern match on the inline handler. |
| 3.2.2 | A | `onchange`/`oninput` that submits a form or navigates (CheckOnInputContextChange) | ⚠️ Warning | Pattern match on the inline handler. |
| 3.3.8 | AA | Paste blocked on a password field (CheckPasteBlocked) | Error | New in WCAG 2.2. |
| 4.1.2 | A | `<iframe>`/`<frame>` without a title (CheckFrameTitle) | Error | |
| 4.1.2 | A | `aria-hidden="true"` on content that can be focused (CheckAriaHiddenFocusable) | ⚠️ Warning | Content hidden by a stylesheet (e.g. closed modals) can't be seen. |
| 4.1.2 | A | Invalid or abstract `role` (CheckInvalidRole) | Error | Allows `doc-*` and `graphics-*` roles. |
| 4.1.2 | A | Unknown `aria-*` attribute (CheckInvalidAriaAttribute) | Error | Checked against WAI-ARIA 1.2. |
| 4.1.2 | A | Role missing required attributes, e.g. `checkbox` → `aria-checked` (CheckRequiredAriaAttributes) | Error | |
| 4.1.2 | A | Focusable element nested inside a link or button (CheckNestedInteractive) | Error | |

Each rule has its own setting under the matching WCAG guideline. Three new settings groups were added:
`perceivable.timeBasedMedia`, `operable.inputModalities` and `understandable.predictable`.

---

## 5. Not detectable from raw HTML

These WCAG 2.2 A/AA criteria need a rendered page, running scripts, or human judgement:

| SC | Why |
|---|---|
| 1.2.1, 1.2.3, 1.2.4, 1.2.5 (media alternatives, live captions, audio description) | Depend on media content. |
| 1.3.2 Meaningful Sequence, 1.3.3 Sensory Characteristics, 1.3.4 Orientation | Need layout or reading the wording. |
| 1.4.1 Use of Color, 1.4.5 Images of Text | Need visual judgement. |
| 1.4.3 / 1.4.11 contrast (beyond inline styles), 1.4.10 Reflow, 1.4.12 Text Spacing, 1.4.13 Content on Hover or Focus | Need the computed CSS. |
| 2.1.2 No Keyboard Trap, 2.4.7 Focus Visible, 2.4.11 Focus Not Obscured | Runtime focus behaviour. |
| 2.2.1 (beyond meta refresh), 2.3.1 Three Flashes | Script timing, video content. |
| 2.4.5 Multiple Ways, 3.2.3 Consistent Navigation, 3.2.4 Consistent Identification, 3.2.6 Consistent Help | Need several pages compared together. |
| 2.5.1, 2.5.2, 2.5.4, 2.5.7 (pointer gestures and cancellation, motion actuation, dragging) | Behaviour defined in script. |
| 3.3.1, 3.3.3, 3.3.4, 3.3.7 (error handling, redundant entry) | Runtime validation behaviour. |
| 4.1.3 Status Messages | Runtime DOM updates. |

---

## 6. Suggested next steps

1. Rule registry with `sc`, `level` and `severity` metadata (X2, X4).
2. Remove or reword the incorrect "deprecated" rules (X5).
3. Turn the verified workbook examples into automated tests. Each row is already a fail/pass fixture with a known
   expected code.
