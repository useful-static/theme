# useful-static theme

The shared theme component for the [Useful Static](https://known.name) family of
browser tools — [cad.place](https://cad.place), [json.place](https://json.place),
[ocr.place](https://ocr.place), [pcb.place](https://pcb.place), [ruler.free](https://ruler.free) and the
[known.name](https://known.name) hub. One canonical source for the palette and the
theme behaviour, so the sites cannot drift apart.

Four files, vendored verbatim into each site:

- **`theme.css`** — the design tokens (colour by role, dark / light / auto), the
  shared focus ring, reduced-motion rule and theme-toggle shape, and the top bar.
- **`theme.js`** — the theme component: resolves the theme before first paint,
  wires the three-state toggle (auto → light → dark), and builds the bar's global
  group.
- **`switcher.css`** — the site-switcher trigger + dropdown, reading the tokens.
- **`switcher.js`** — the site switcher: the org/tool mark + site name as one control
  opening a dropdown of the live family.

## Colour, by role

Call sites read the semantic alias, never a raw value or a colour literal. Match on
**role**, never on a site's local token name.

| Role | Alias | Dark | Light |
|---|---|---|---|
| page ground | `--ground` | `#0f1115` | `#f4f5f7` |
| panel / card | `--panel` | `#191c23` | `#ffffff` |
| top bar | `--bar` | `#0f1115` | `#f4f5f7` |
| subtle fill | `--fill` | `#14171d` | `#eceef2` |
| line | `--line` | `#2a2f3a` | `#e2e5ea` |
| line, strong | `--line-strong` | `#3a4150` | `#cdd2da` |
| ink | `--ink` | `#e7e9ee` | `#1a1d24` |
| ink, dim | `--ink-dim` | `#9aa2b1` | `#5b616e` |
| accent (brand red) | `--accent` | `#e5484d` | `#e5484d` |
| accent, soft | `--accent-soft` | `color-mix(in srgb, var(--accent) 16%, transparent)` | `color-mix(in srgb, var(--accent) 10%, transparent)` |
| link | `--link` | `#8ab4ff` | `#1f5fd1` |

`#e5484d` is the brand red — the fill of the org logo and the stroke of every tool
mark. It wins over any locally-prettier alternative, in both modes. Where an alpha
is needed, use `color-mix(in srgb, var(--accent) N%, transparent)`, never a frozen
`rgba(...)`.

## Theme — three modes, one behaviour

| | |
|---|---|
| Attribute | `data-theme` on `<html>`; absent or `auto` follows the system |
| Boot | before first paint, so a dark-preferring browser never flashes light |
| System | `auto` resolves `prefers-color-scheme` and follows it live |
| Persistence | `localStorage`, per site (the key is per site) |
| Cycle | `auto → light → dark → auto` |
| Glyph | `A` auto · `☀` light · `☾` dark — fixed width, never a resizing word |
| Tooltip | `Theme: auto (system: dark) — click for light` |

The tooltip is load-bearing: the glyph cannot say what `auto` currently resolves to.

## Consuming it

The sites are static, offline-first and self-hostable, with no shared runtime build.
Each site **vendors a verbatim copy** of `theme.css` and `theme.js` (same-origin, so
nothing loads from another origin) and includes them in `<head>`:

```html
<link rel="stylesheet" href="theme.css">
<script src="theme.js" data-key="cadv.theme"></script>
```

`theme.js` is a blocking classic script, so it resolves the theme before paint.
`data-key` is the site's own `localStorage` key (separate origins never collide).
Once the DOM is ready, wire the toggle button:

```js
Theme.mount(document.getElementById("themebtn"));
```

`Theme` also exposes `mode()`, `resolve(mode)`, `set(mode)`, `cycle()`, `key` and
`globals(box)`. Every theme change fires `themechange` on `document` (`detail.mode`,
`detail.resolved`), for a page that paints in the theme's colours itself.

## The top bar

Every page of every site has the same bar, so a change here reaches all of them.
The site writes the markup; `theme.css` styles it and `theme.js` completes the
global group:

```html
<header class="us-bar">
  <div id="tb" class="us-tb"><span id="siteswitch"></span> …the tool's own controls…</div>
  <div id="hdend" data-us-globals>
    <button data-us="help">?</button>   <!-- or <a data-us="help" href="about.html">?</a> -->
  </div>
</header>
```

| | |
|---|---|
| Left | the site switcher first, then the tool's controls (they fold or scroll on a narrow screen; the bar stays one row) |
| Right | the global group: **theme · ? · full screen**, in that order, never folded |
| Theme | made by `theme.js` unless the group holds one (`data-us="theme"`) |
| `?` | the site's help, or its About page; always the glyph `?` |
| Full screen | made by `theme.js` (the whole page) unless the site marks its own (`data-us="fullscreen"`); hidden where the browser has no Fullscreen API |
| Size | the bar 48 px tall at least; the group's controls 28 px with a mouse, 40 px on touch |
| Phone | at ≤ 480 px the switcher shows its mark alone, and a `.us-trail` is hidden |
| Other pages | a page below the app (help, a list check) says where it is in a `<span class="us-trail">`, then links to the app as **Open the app** (the same words on every site; they fit a 320 px phone) |
| No script | a page with no script of its own (every help page) names its site on the switcher, which mounts itself: `<span id="siteswitch" data-us-site="cad.place" data-us-home="/">` |

A help page's bar, the same on every site:

```html
<header class="us-bar"><div id="tb" class="us-tb"><span id="siteswitch" data-us-site="json.place" data-us-home="/"></span><span class="us-trail">Help ·</span><a href="/">Open the app</a></div>
<div id="hdend" data-us-globals><a data-us="help" href="/help/">?</a></div></header>
```

A site does not restyle the bar or the group, and keeps its own button styles off
`.siteswitch-trigger` and `.us-global`.

## Keys

`theme.js` owns `?`: on every page it presses the bar's `?` (a help box opens or
closes, a help link goes to its page). A site never binds `?` itself. It is not
taken while typing in a field, with Ctrl / Alt / Cmd held, or when the page has
already used the key.

The family's other shared keys are bound by each site, the same way everywhere:
`Esc` closes what is open, `F` fits the view, `+` `−` zoom, `M` measures,
`Ctrl+O` opens a file, `Ctrl+Z` undoes. A key the family uses never means
something else on another site.

## The site switcher

The top-left org/tool mark + site name is ONE control that opens a dropdown of the
live family — the navigation guaranteed on every page of every site. Its marks are
inline SVG and its links go to the listed sites. One thing comes from another
origin: the family list, a data file on known.name (below).

| | |
|---|---|
| Mount | `Switcher.mount(el, 'cad.place')` — the current site's domain |
| Trigger | the tool's mark + the site name + a caret; the name carries `title` so a site may fold just the name (the mark stays visible at every width) |
| Open | hover (mouse, short grace), tap/click (touch), focus + Enter/Space/ArrowDown. A click on a menu hover opened keeps it open; the next click closes it |
| Close | Esc wherever the focus is, click/tap outside, tabbing out, choosing a row |
| Rows | the released family (`family.json`, below), each its mark + name + domain; the current site's row is marked and links home (`./`) |
| Keyboard | ArrowUp/Down move, Home/End jump, Esc closes back to the trigger |

The canonical marks (24-viewBox stroke icons, `stroke:var(--accent)`; the org mark is
the red square + three bars):

| Site | Mark |
|---|---|
| cad.place | isometric cube (hexagon + the three inner edges) |
| json.place | curly braces `{ }` |
| ocr.place | a scan frame — four corner brackets around three lines of text |
| pcb.place | a chip — square with pin stubs |
| ruler.free | a ruler — rectangle with tick marks |
| known.name | the org mark (red rounded square + three white bars) |

### The family list: one file on known.name

The list the switcher shows lives in one place, `https://known.name/family.json`
(the `known.name` repo, `public/family.json`), so **listing or unlisting a site
is one edit and one deploy of known.name**: no site is redeployed. Each page uses
the list cached in its browser (up to a day old, refreshed in the background
when older), else the built-in list in `switcher.js`, which covers a first
visit, offline use and a page whose policy refuses the request.

| | |
|---|---|
| Request | one `GET https://known.name/family.json` per browser per day; no cookies, no referrer |
| Served with | `Access-Control-Allow-Origin: *`, `Cross-Origin-Resource-Policy: cross-origin` (known.name `public/_headers`) |
| A site's CSP | `connect-src` must allow `https://known.name`; where it does not, the built-in list is used |
| What it may contain | domains, names, and marks as SVG path data in a 24 or 64 viewBox, with fills only `#e5484d` or `#fff`. `check()` refuses anything else, and the switcher draws with DOM calls, never `innerHTML` (`tests/family.test.mjs`) |
| An unreleased site | not in `family.json` and not in the built-in list, so no page anywhere names it |
| After unlisting a released site | remove it from the built-in list at the next theme release, or offline pages still show it |

```sh
node tools/family-json.mjs > ../known.name/public/family.json      # the built-in list, as the published file
node tools/family-json.mjs --check ../known.name/public/family.json
node --test tests/*.test.mjs
```

The released family is `cad.place, json.place, ocr.place, pcb.place, ruler.free, known.name`.
Include `switcher.css` + `switcher.js` and mount
on a top-left container:

```html
<link rel="stylesheet" href="switcher.css">
<script src="switcher.js"></script>
<span id="siteswitch"></span>
```

```js
Switcher.mount(document.getElementById("siteswitch"), "cad.place");
```

## Keeping the copies in step

This repo is the **canonical source**. A site's copy is a copy: it carries a comment
saying so, and a verify check hashes it against these files so a hand-edit fails
loudly. **When a shared value changes, it changes here and in every site in one
engagement.** Verify by reading the value back out of the live DOM on each site —
`getComputedStyle(document.documentElement).getPropertyValue("--accent")` resolves
the alias and the mode, which reading CSS does not — and check both themes.

## Type and shape (applied by each site)

Body `15px/1.55` system stack; mono `ui-monospace, SFMono-Regular, Menlo, monospace`
for values and code, never the wordmark; card radius `12px`, control radius `6px`;
border `1px solid var(--line)` going `var(--accent)` on hover/focus. The top bar is
sticky, full-bleed `--bar` with a `1px solid var(--line)` bottom rule: logo + name +
document controls on the left, the theme toggle and other global controls on the
right.