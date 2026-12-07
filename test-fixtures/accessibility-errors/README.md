# Accessibility Checker test fixtures

This folder is a deliberately broken website. It contains **5 instances of every error the extension reports**
(83 rules, 420 diagnostics in total). The instances sit in different parts of the page and use different HTML syntax.
Use it to check that the extension works, to demo it, or to confirm a rule change didn't break anything.

## What's in the folder

| File | Contains |
|---|---|
| `all-element-errors.html` | Every rule that can occur more than once in a page, 5 times each (380 diagnostics). |
| `pages/01–05-missing-lang-and-title.html` | One page-level error of each kind per file: no `lang`, no `<title>`, no way to skip repeated content. |
| `pages/06–10-invalid-lang-empty-title.html` | Invalid `lang`, empty `<title>`, and a trailing `<plaintext>` element. |
| `frameset-page.html` | 5 `<frameset>` and 5 `<frame>` elements. These can only exist in a page with no `<body>`. |

Some errors can only happen **once per page**, such as a missing `<title>`, so their 5 instances are spread across the
10 files in `pages/`. `<plaintext>` turns the rest of the file into text, so it can only appear at the end of a page.

Every intentional error is preceded by a marker comment, for example:

```html
<!-- [1.4.3 contrast 2/5] 6-digit hex, no spaces, background shorthand -->
<span style="background:#ffffff;color:#aaaaaa">Pale grey on white</span>
```

To find all instances of a rule, search the file for its marker, e.g. `[1.4.3` or `[BP font`. Everything without a
marker is written to pass.

The instances vary in:
- **Where they are:** `<head>`, header, nav, tables, forms, lists, figures, `<aside>` and `<footer>`.
- **How they're written:** uppercase tags (`<IMG SRC=…>`), unquoted and single-quoted attributes, self-closing syntax,
  attributes split across lines, character entities (`&nbsp;`), and reversed attribute order.

---

## How to view these errors with the extension

### 1. Start the extension in development mode

1. Open the **Accessibility-Checker** repository folder in VS Code.
2. The first time, install dependencies in a terminal: `npm install`
3. Press **F5**, or open the *Run and Debug* view and choose **Run Extension**.
   This runs the `watch` build task and opens a second VS Code window titled **[Extension Development Host]**, with
   your local build of the extension loaded.

> If you also have a published copy of Accessibility Checker installed, the development build replaces it in the
> Extension Development Host window. If you see old codes, such as **4.1.1** for duplicate IDs, you are looking at the
> installed copy, not your build.

### 2. Open this folder in the Extension Development Host

In the **[Extension Development Host]** window, choose **File → Open Folder…** and select
`test-fixtures/accessibility-errors`.

Open this folder rather than the whole repository. The report commands scan every `.html` file in the open folder,
so this keeps the report to these fixtures only.

### 3. See errors in the editor

1. Open `all-element-errors.html`.
   - The **status bar** (bottom-left) shows the file's totals: **"310 errors, 70 warnings"**, on a red background
     because the file has errors. Hover over it for a breakdown by WCAG principle, best-practice issues, and totals
     across every file checked so far. Click it to open the Problems panel.
   - A file with no issues shows **"No accessibility issues"**. The item hides for non-HTML files.
2. Errors appear as red squiggles and Warnings as yellow squiggles. **Hover** over one to see the message, its WCAG
   success criterion (the "code"), and the source "Accessibility Checker".
3. Open the **Problems** panel with **Ctrl+Shift+M** (Cmd+Shift+M on macOS) to see the full list.
   - Type `1.4.3` in the Problems filter box to show only one success criterion.
   - Click a problem to jump to it.
   - The panel only lists files you have opened. Open the files in `pages/` and `frameset-page.html` to see theirs.
4. **Try a fix.** Add `alt="Company logo"` to the `<img src="logo.png">` in the header. About 300 ms after you stop
   typing, that diagnostic disappears, the status bar changes to "309 errors, 70 warnings", and the 1.1.1 count drops
   from 5 to 4. Undo (Ctrl+Z) to bring it back.

### 4. Generate a report for the whole folder

The extension adds three buttons to the **status bar** (bottom-right). The same commands are in the Command Palette
(**Ctrl+Shift+P**):

| Status bar button | Command | What it does |
|---|---|---|
| **Generate Report** | `Generate Report` | Opens a report panel inside VS Code. |
| **Generate Report File** | `Generate Report File` | Saves a standalone HTML report you can open in any browser or share. |
| **Generate JSON data** | `Generate JSON Data` | Saves the raw results as JSON, with the totals in a `summary` object at the top (each file also has its own `statistics.summary`). |

In the **Generate Report** panel:
- The **Summary** at the top shows the totals: issues, errors, warnings, WCAG vs best-practice issues, and files with
  issues. For this folder: **420 issues, 345 errors, 75 warnings, 310 WCAG, 110 best practice, 12 of 12 files**.
  The summary updates when you select a file in the tree, and screen readers announce the new totals.
- The **file tree** below it starts on **Overall**. Click a file name to see only that file.
- The **pie chart** shows diagnostics per WCAG principle, and the **bar chart** shows counts per success criterion.
- The **Guideline Codes** table lists each code and message.
- When a single file is selected, the **Errors** list shows every diagnostic with its `line:column`. Click a location
  (or Tab to it and press Enter) to jump to that spot in the editor.

Best-practice rules (obsolete tags, `<b>`/`<i>`, more than one `<h1>`) have no WCAG code. They appear as editor
diagnostics but are not counted in the charts.

### 5. Turn rules off and on

Each rule has a setting. Open **Settings (Ctrl+,)**, search for `accessibilityChecker`, and click **Edit in
settings.json** under a group. For example, to stop reporting low-contrast text, and heading levels skipped after an
`<h2>` (3 of the 5 skips in this fixture):

```jsonc
"accessibilityChecker.perceivable.distinguishable": {
  "text contrast below minimum (inline styles).": false
},
"accessibilityChecker.operable.navigable": {
  "Header nesting - header following h2 is incorrect.": false
}
```

The active file is re-checked as soon as you save the setting, and the matching diagnostics disappear. Other open
files update when you switch to them, and the report reflects the change the next time you generate it.

---

## Expected results

Use these numbers to confirm the extension is working. They were measured by running the extension's rules against
this folder with the default settings.

### Totals

| Report summary (Overall) | Count |
|---|---|
| Total issues | **420** |
| Errors | 345 |
| Warnings | 75 |
| WCAG issues | 310 (Perceivable 115, Operable 95, Understandable 50, Robust 50) |
| Best practice (no WCAG code, not charted) | 110 |
| Files with issues | 12 of 12 |

| File | Status bar | Total |
|---|---|---|
| `all-element-errors.html` | 310 errors, 70 warnings | 380 |
| `frameset-page.html` | 10 errors, 0 warnings | 10 |
| `pages/01–05` | 2 errors, 1 warning (each) | 3 |
| `pages/06–10` | 3 errors, 0 warnings (each) | 3 |

**Why 2.4.4 shows 10 instead of 5:** an image-only link with no alt text (rule 2) also has no link text, so the
"link has no text" rule fires on those 5 links too. That's correct behaviour: a screen reader announces those links
with no name.

### Per rule

"Rule" matches the row of the same name in [`docs/WCAG-2.2-Criteria-Examples.xlsx`](../../docs/WCAG-2.2-Criteria-Examples.xlsx),
which also shows a failing and a passing example for each rule.

| # | SC | Rule | Severity | Expected | Where |
|---|---|---|---|---|---|
| 1 | 1.1.1 | Include an alt attribute on every image | Error | 5 | all-element-errors.html |
| 2 | 1.1.1 | Image used as anchor should have Alt text. | Error | 5 | all-element-errors.html |
| 3 | 1.1.1 | Image buttons (&lt;input type="image"&gt;) need alt text describing the action. | Error | 5 | all-element-errors.html |
| 4 | 1.1.1 | Image map &lt;area&gt; elements with an href need alt text. | Error | 5 | all-element-errors.html |
| 5 | 1.1.1 | &lt;object&gt; elements need a text alternative. | Error | 5 | all-element-errors.html |
| 6 | 1.1.1 | Elements with role="img" need an accessible name. | Error | 5 | all-element-errors.html |
| 7 | 1.2.2 | Videos with audio need a captions track. | Warning | 5 | all-element-errors.html |
| 8 | 1.3.1 | Text, password, radio, checkbox and file inputs need an associated &lt;label&gt; | Error | 5 | all-element-errors.html |
| 9 | 1.3.1 | Select elements should have an associated label. | Error | 5 | all-element-errors.html |
| 10 | 1.3.1 | Textarea tags should have an associated label | Error | 5 | all-element-errors.html |
| 11 | 1.3.1 | Include a caption for each table. | Warning | 5 | all-element-errors.html |
| 12 | 1.3.1 | Table header tags should have associated text or image with alternative text. | Error | 5 | all-element-errors.html |
| 13 | 1.3.1 | Heading level skipped | Warning | 5 | all-element-errors.html |
| 14 | 1.3.1 | Forms with multiple radio buttons should use fieldset and legend to group them. | Error | 5 | all-element-errors.html |
| 15 | 1.3.1 | Forms with fieldset should have a legend | Error | 5 | all-element-errors.html |
| 16 | 1.3.1 | The legend tag should only be used with a fieldset element | Error | 5 | all-element-errors.html |
| 17 | 1.3.1 | Broken ARIA menu: role="menu" must contain menuitem / menuitemcheckbox / menuitemradio | Error | 5 | all-element-errors.html |
| 18 | 1.3.1 | &lt;li&gt; elements must be contained in a &lt;ul&gt;, &lt;ol&gt;, or &lt;menu&gt;. | Error | 5 | all-element-errors.html |
| 19 | 1.3.1 | &lt;dt&gt;/&lt;dd&gt; elements must be contained in a &lt;dl&gt;. | Error | 5 | all-element-errors.html |
| 20 | 1.3.5 | autocomplete must use a valid HTML autofill token. | Error | 5 | all-element-errors.html |
| 21 | 1.4.2 | Video and audio tags should have control attribute for pausing and volume | Error | 5 | all-element-errors.html |
| 22 | 1.4.3 | Text contrast must be at least 4.5:1 (3:1 for large text). Checked when colours are set inline. | Error | 5 | all-element-errors.html |
| 23 | 1.4.4 | Do not disable zooming in the viewport meta tag. | Error | 5 | all-element-errors.html |
| 24 | 2.1.1 | Include an href attribute to make text a hyperlink. | Error | 5 | all-element-errors.html |
| 25 | 2.1.1 | onmouseover is missing onfocus attribute | Error | 5 | all-element-errors.html |
| 26 | 2.1.1 | onmouseout is missing onblur attribute | Error | 5 | all-element-errors.html |
| 27 | 2.1.1 | onmouseleave is missing onblur attribute | Error | 5 | all-element-errors.html |
| 28 | 2.1.1 | onmousedown is missing onkeydown attribute | Error | 5 | all-element-errors.html |
| 29 | 2.1.1 | onclick on an element that cannot receive keyboard focus or has no keyboard handler. | Error | 5 | all-element-errors.html |
| 30 | 2.1.1 | Elements with an interactive ARIA role must be focusable. | Error | 5 | all-element-errors.html |
| 31 | 2.2.1 | Meta refresh with a time-out is used | Error | 5 | all-element-errors.html |
| 32 | 2.2.2 | The &lt;marquee&gt; tag is deprecated | Error | 5 | all-element-errors.html |
| 33 | 2.2.2 | &lt;blink&gt; tag is deprecated | Error | 5 | all-element-errors.html |
| 34 | 2.4.1 | Provide a way to skip repeated content (landmarks, headings, or a skip link). | Warning | 5 | pages/01–05 (1 each) |
| 35 | 2.4.2 | Include a title for each page. | Error | 5 | pages/01–05 (1 each) |
| 36 | 2.4.2 | Titles should have associated text. | Error | 5 | pages/06–10 (1 each) |
| 37 | 2.4.3 | Avoid tabindex values greater than 0. | Warning | 5 | all-element-errors.html |
| 38 | 2.4.4 | Anchor tags should have associated text. | Error | **10** | all-element-errors.html (see note above) |
| 39 | 2.4.6 | Heading tags should have associated text or image. | Error | 5 | all-element-errors.html |
| 40 | 2.5.3 | aria-label must contain the visible text. | Warning | 5 | all-element-errors.html |
| 41 | 2.5.8 | Interactive targets must be at least 24×24 CSS pixels (checked when sized inline). | Warning | 5 | all-element-errors.html |
| 42 | 3.1.1 | Include a lang attribute to provide the page's language. | Error | 5 | pages/01–05 (1 each) |
| 43 | 3.1.1 | Language is not recognized by HTML. | Error | 5 | pages/06–10 (1 each) |
| 44 | 3.1.2 | lang attributes inside the page must be valid language codes. | Error | 5 | all-element-errors.html |
| 45 | 3.2.1 | Receiving focus must not change context. | Warning | 5 | all-element-errors.html |
| 46 | 3.2.2 | Changing a control's value must not automatically submit or navigate. | Warning | 5 | all-element-errors.html |
| 47 | 3.3.2 | Input elements should only have one associated label. | Warning | 5 | all-element-errors.html |
| 48 | 3.3.2 | Select elements should only have one associated label. | Warning | 5 | all-element-errors.html |
| 49 | 3.3.2 | Textarea elements should only have one associated label. | Warning | 5 | all-element-errors.html |
| 50 | 3.3.2 | Labels should have associated text. | Error | 5 | all-element-errors.html |
| 51 | 3.3.8 | Do not block pasting into password fields. | Error | 5 | all-element-errors.html |
| 52 | 4.1.2 | Place text content within the &lt;button&gt; element. | Error | 5 | all-element-errors.html |
| 53 | 4.1.2 | Give input element a value attribute. | Error | 5 | all-element-errors.html |
| 54 | 4.1.2 | IDs must be unique | Error | 5 | all-element-errors.html |
| 55 | 4.1.2 | Broken ARIA reference (aria-labelledby / aria-describedby) | Error | 5 | all-element-errors.html |
| 56 | 4.1.2 | &lt;iframe&gt;/&lt;frame&gt; elements need a title. | Error | 5 | all-element-errors.html |
| 57 | 4.1.2 | aria-hidden="true" content must not be focusable. | Warning | 5 | all-element-errors.html |
| 58 | 4.1.2 | role must be a valid WAI-ARIA role. | Error | 5 | all-element-errors.html |
| 59 | 4.1.2 | aria-* attributes must be valid WAI-ARIA attributes. | Error | 5 | all-element-errors.html |
| 60 | 4.1.2 | Custom widgets must have the ARIA attributes their role requires. | Error | 5 | all-element-errors.html |
| 61 | 4.1.2 | Interactive elements must not contain other focusable elements. | Error | 5 | all-element-errors.html |
| 62 | — | There should only be one &lt;h1&gt; per page. | Error | 5 | all-element-errors.html (the 5 `<h1>`s) |
| 63 | — | Input elements should not have an alt attribute unless type is 'image'. | Error | 5 | all-element-errors.html |
| 64 | — | &lt;acronym&gt; is obsolete; use &lt;abbr&gt;. | Error | 5 | all-element-errors.html |
| 65 | — | &lt;applet&gt; is obsolete; use &lt;object&gt;. | Error | 5 | all-element-errors.html |
| 66 | — | &lt;basefont&gt; is obsolete; use CSS. | Error | 5 | all-element-errors.html |
| 67 | — | &lt;big&gt; is obsolete; use CSS. | Error | 5 | all-element-errors.html |
| 68 | — | &lt;center&gt; is obsolete; use CSS text-align. | Error | 5 | all-element-errors.html |
| 69 | — | &lt;dir&gt; is obsolete; use &lt;ul&gt;. | Error | 5 | all-element-errors.html |
| 70 | — | &lt;embed&gt; flagged as deprecated; checker suggests &lt;object&gt;. | Error | 5 | all-element-errors.html |
| 71 | — | &lt;font&gt; is obsolete; use CSS. | Error | 5 | all-element-errors.html |
| 72 | — | &lt;frame&gt; is obsolete; use &lt;iframe&gt;. | Error | 5 | frameset-page.html |
| 73 | — | &lt;frameset&gt; is obsolete. | Error | 5 | frameset-page.html |
| 74 | — | &lt;isindex&gt; is obsolete; use a &lt;form&gt;. | Error | 5 | all-element-errors.html |
| 75 | — | &lt;menu&gt; flagged as deprecated; checker suggests &lt;ul&gt;. | Error | 5 | all-element-errors.html |
| 76 | — | &lt;noframes&gt; is obsolete. | Error | 5 | all-element-errors.html |
| 77 | — | &lt;plaintext&gt; is obsolete; use &lt;pre&gt;. | Error | 5 | pages/06–10 (1 each) |
| 78 | — | &lt;s&gt; flagged as deprecated; checker suggests CSS. | Error | 5 | all-element-errors.html |
| 79 | — | &lt;strike&gt; is obsolete; use &lt;del&gt; or &lt;s&gt;. | Error | 5 | all-element-errors.html |
| 80 | — | &lt;tt&gt; is obsolete; use &lt;code&gt; or &lt;kbd&gt;. | Error | 5 | all-element-errors.html |
| 81 | — | &lt;u&gt; flagged as deprecated; checker suggests CSS. | Error | 5 | all-element-errors.html |
| 82 | — | Consider &lt;em&gt; instead of &lt;i&gt;. | Warning | 5 | all-element-errors.html |
| 83 | — | Consider &lt;strong&gt; instead of &lt;b&gt;. | Warning | 5 | all-element-errors.html |

If a count differs, either a rule's behaviour has changed (update this table) or a regression has been introduced.
Search for the rule's marker comment to inspect each instance.
