<!-- webwriter:metadata:start -->
# Geogebra (`@webwriter/geogebra@2.2.0`)
[License: MIT](LICENSE) · Version 2.2.0 · `npm install @webwriter/geogebra`

Use the mathematics learning apps of GeoGebra for algebra and geometry.
<!-- webwriter:metadata:end -->

<!-- webwriter:manual:start -->
GeoGebra's math apps as widgets. They load GeoGebra from geogebra.org, so readers need an internet connection.

**Which tag.** `<webwriter-geogebra-geometry>` for ruler-and-compass constructions; `<webwriter-geogebra-classic>` for graphs with algebra view, spreadsheet or CAS, and whenever you set `perspective`; `<webwriter-geogebra-3d>` for 3D; `<webwriter-geogebra>` (Calculator Suite) when learners should pick the calculator; `<webwriter-geogebra-scientific>` for a plain calculator; `<webwriter-geogebra-notes>` for a whiteboard. For the equation editor, add `type="evaluator"` to any tag.

**Content.** Markup cannot build a construction object by object: there are no child elements to author and no attribute for GeoGebra commands. Load one with `src`: turn a material link from the author, such as geogebra.org/m/abcd1234, into `src="ggbid:abcd1234"`, and never invent an id. A material opens in the app of the tag; use `<webwriter-geogebra-classic>`, which has every view, when you do not know its app. Without `src` the app starts blank. The widget saves edits and imports in its data block, which then replaces `src`. Write nothing inside the tag, not even a fallback text; put the task in the document next to it.

**On/off attributes take the strings "true" and "false"**, unlike HTML boolean attributes: write `showtoolbar="false"` or `enablecas="true"`. A bare attribute such as `showmenubar` counts as false; a missing one keeps its default.

**Common settings.**
- Limit the tools with `customtoolbar`, using GeoGebra's tool numbers: 0 Move, 1 Point, 2 Line, 3 Parallel line, 4 Perpendicular line, 5 Intersect, 8 Perpendicular bisector, 9 Angle bisector, 10 Circle with center through point, 15 Segment, 16 Polygon, 19 Midpoint, 36 Angle, 38 Distance or length. It limits only the toolbar: learners can still type commands in the input line (hide it with `showalgebrainput="false"`) and edit object definitions in the right-click properties (`enablerightclick="false"` turns them off, and with them shortcuts such as Delete, so learners remove mistakes with undo). A task text may ask only for tools in the list: to have learners measure, include 38 or 36.
- Explore only, no constructing: `showtoolbar="false" showalgebrainput="false" enablerightclick="false"`, optionally `showreseticon="true"`. Learners can still drag free points and sliders. Add `enableshiftdragzoom="false" showzoombuttons="false"` to keep the view fixed.

```html
<webwriter-geogebra-geometry customtoolbar="0 | 1 | 15 | 10 | 5" showalgebrainput="false"></webwriter-geogebra-geometry>
<webwriter-geogebra-classic src="ggbid:abcd1234" showtoolbar="false" showalgebrainput="false" showreseticon="true"></webwriter-geogebra-classic>
```
<!-- webwriter:manual:end -->

<!-- webwriter:reference:start -->
## Usage
Each widget is a custom element with a script and a stylesheet. From a CDN:

```html
<link href="https://cdn.jsdelivr.net/npm/@webwriter/geogebra/dist/widgets/webwriter-geogebra.css" rel="stylesheet">
<script type="module" src="https://cdn.jsdelivr.net/npm/@webwriter/geogebra/dist/widgets/webwriter-geogebra.js"></script>
<webwriter-geogebra></webwriter-geogebra>
```

With a bundler, run `npm install @webwriter/geogebra` and import `@webwriter/geogebra/widgets/webwriter-geogebra.js`.

## `WebwriterGeogebra` (`<webwriter-geogebra>`)

GeoGebra Calculator Suite (type "suite"): learners switch between GeoGebra's graphing, geometry, 3D and CAS calculators in one applet; use it for open exploration. Load a construction with `src` or leave it out for a blank app.

Unlike the other tags, it has no undo and redo buttons (its `ggbstyles` hide them) and `enablefilefeatures` defaults to "false".

**Shared attributes:** `ggbstyles`, `type`, `width`, `height`, `src`, `bordercolor`, `borderradius`, `enablerightclick`, `enablelabeldrags`, `enableshiftdragzoom`, `showzoombuttons`, `errordialogsactive`, `showmenubar`, `showtoolbar`, `showtoolbarhelp`, `customtoolbar`, `showalgebrainput`, `showreseticon`, `language`, `country`, `appletid`, `allowstylebar`, `randomize`, `randomseed`, `usebrowserforjs`, `showlogging`, `capturingthreshold`, `enablefilefeatures`, `enableundoredo`, `perspective`, `enable3d`, `enablecas`, `algebrainputposition`, `preventfocus`, `scalecontainerclass`, `autoheight`, `allowupscale`, `playbutton`, `scale`, `showanimationbutton`, `showfullscreenbutton`, `showsuggestionbuttons`, `showstarttooltip`, `rounding`, `buttonshadows`, `buttonrounding`, `buttonbordercolor`, `editorbackgroundcolor`, `editorforegroundcolor`, `textmode`, `showkeyboardonfocus`, `keyboardtype`, `transparentgraphics`, `disabledjavascript`, `detachedkeyboardparent` (see Shared attributes).

**Data block:** The edited or imported construction.

<details>
<summary>JSON Schema</summary>

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "$id": "https://cdn.jsdelivr.net/npm/@webwriter/geogebra@2/schemas/construction.schema.json",
  "title": "GeoGebra construction",
  "description": "The construction as edited in the applet or imported; the widget writes it, never write it by hand. It wins over the src attribute, which the widget then removes.",
  "type": "object",
  "properties": {
    "src": {
      "type": "string",
      "pattern": "^data:[^,]*;base64,",
      "description": "The .ggb file (a zip archive) as a base64 data URL: \"data:application/vnd.geogebra.file;base64,…\". A value that does not start with \"data:\" is ignored."
    }
  }
}
```

</details>

**Events:**
- `focus`: Fired when the GeoGebra applet gains focus.
- `ggb-load`: Fired when the GeoGebra applet has loaded; `detail.api` is the applet's GeoGebra API (evalCommand, getBase64, …).

**CSS parts:**
- `applet`: The iframe that holds the GeoGebra applet.

**CSS properties:**
- `--ww-text-color`: Text color of the widget (the note shown when printing without a loaded applet).
- `--ww-font-family`: Font of the widget.
- `--ww-link-color`: Color of the focus ring around the applet.

**Methods:**
- `importConstruction(files)`: Replaces the construction with the first of the given .ggb files (the "Import construction" action).
- `importGgb(file)`: Reads a .ggb file and returns a function that replaces the construction with it; throws for a file that is no zip archive.
- `exportGgb()`: The current construction as a .ggb file, or null when there is none.
- `exportPng()`: A PNG picture of the graphics view, or null while the applet is not loaded.
- `exportSvg()`: An SVG picture of the graphics view, or null while the applet is not loaded or after 8 seconds without an answer.
- `focus(options)`: Focuses the applet's iframe.

**Editing config:** `label: Geogebra` · `importFormats: .ggb` · `exportFormats: .ggb, image/png, image/svg+xml` · `content: text*`

## `WebwriterGeogebraGeometry` (`<webwriter-geogebra-geometry>`)

GeoGebra Geometry (type "geometry"): ruler-and-compass constructions with points, lines, circles, polygons and angles; use it for tasks such as constructing a perpendicular bisector. Load a construction with `src` or leave it out for a blank sheet.

**Shared attributes:** `ggbstyles`, `type`, `width`, `height`, `src`, `bordercolor`, `borderradius`, `enablerightclick`, `enablelabeldrags`, `enableshiftdragzoom`, `showzoombuttons`, `errordialogsactive`, `showmenubar`, `showtoolbar`, `showtoolbarhelp`, `customtoolbar`, `showalgebrainput`, `showreseticon`, `language`, `country`, `appletid`, `allowstylebar`, `randomize`, `randomseed`, `usebrowserforjs`, `showlogging`, `capturingthreshold`, `enablefilefeatures`, `enableundoredo`, `perspective`, `enable3d`, `enablecas`, `algebrainputposition`, `preventfocus`, `scalecontainerclass`, `autoheight`, `allowupscale`, `playbutton`, `scale`, `showanimationbutton`, `showfullscreenbutton`, `showsuggestionbuttons`, `showstarttooltip`, `rounding`, `buttonshadows`, `buttonrounding`, `buttonbordercolor`, `editorbackgroundcolor`, `editorforegroundcolor`, `textmode`, `showkeyboardonfocus`, `keyboardtype`, `transparentgraphics`, `disabledjavascript`, `detachedkeyboardparent` (see Shared attributes).

**Data block:** The edited or imported construction.

<details>
<summary>JSON Schema</summary>

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "$id": "https://cdn.jsdelivr.net/npm/@webwriter/geogebra@2/schemas/construction.schema.json",
  "title": "GeoGebra construction",
  "description": "The construction as edited in the applet or imported; the widget writes it, never write it by hand. It wins over the src attribute, which the widget then removes.",
  "type": "object",
  "properties": {
    "src": {
      "type": "string",
      "pattern": "^data:[^,]*;base64,",
      "description": "The .ggb file (a zip archive) as a base64 data URL: \"data:application/vnd.geogebra.file;base64,…\". A value that does not start with \"data:\" is ignored."
    }
  }
}
```

</details>

**Events:**
- `focus`: Fired when the GeoGebra applet gains focus.
- `ggb-load`: Fired when the GeoGebra applet has loaded; `detail.api` is the applet's GeoGebra API (evalCommand, getBase64, …).

**CSS parts:**
- `applet`: The iframe that holds the GeoGebra applet.

**CSS properties:**
- `--ww-text-color`: Text color of the widget (the note shown when printing without a loaded applet).
- `--ww-font-family`: Font of the widget.
- `--ww-link-color`: Color of the focus ring around the applet.

**Methods:**
- `importConstruction(files)`: Replaces the construction with the first of the given .ggb files (the "Import construction" action).
- `importGgb(file)`: Reads a .ggb file and returns a function that replaces the construction with it; throws for a file that is no zip archive.
- `exportGgb()`: The current construction as a .ggb file, or null when there is none.
- `exportPng()`: A PNG picture of the graphics view, or null while the applet is not loaded.
- `exportSvg()`: An SVG picture of the graphics view, or null while the applet is not loaded or after 8 seconds without an answer.
- `focus(options)`: Focuses the applet's iframe.

**Editing config:** `label: Geogebra Geometry` · `importFormats: .ggb` · `exportFormats: .ggb, image/png, image/svg+xml` · `content: text*`

## `WebwriterGeogebra3d` (`<webwriter-geogebra-3d>`)

GeoGebra 3D Graphing Calculator (type "3d"): plot surfaces, planes, solids and points in space and rotate the view; use it for spatial geometry and functions of two variables. Load a construction with `src` or leave it out for an empty 3D view.

**Shared attributes:** `ggbstyles`, `type`, `width`, `height`, `src`, `bordercolor`, `borderradius`, `enablerightclick`, `enablelabeldrags`, `enableshiftdragzoom`, `showzoombuttons`, `errordialogsactive`, `showmenubar`, `showtoolbar`, `showtoolbarhelp`, `customtoolbar`, `showalgebrainput`, `showreseticon`, `language`, `country`, `appletid`, `allowstylebar`, `randomize`, `randomseed`, `usebrowserforjs`, `showlogging`, `capturingthreshold`, `enablefilefeatures`, `enableundoredo`, `perspective`, `enable3d`, `enablecas`, `algebrainputposition`, `preventfocus`, `scalecontainerclass`, `autoheight`, `allowupscale`, `playbutton`, `scale`, `showanimationbutton`, `showfullscreenbutton`, `showsuggestionbuttons`, `showstarttooltip`, `rounding`, `buttonshadows`, `buttonrounding`, `buttonbordercolor`, `editorbackgroundcolor`, `editorforegroundcolor`, `textmode`, `showkeyboardonfocus`, `keyboardtype`, `transparentgraphics`, `disabledjavascript`, `detachedkeyboardparent` (see Shared attributes).

**Data block:** The edited or imported construction.

<details>
<summary>JSON Schema</summary>

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "$id": "https://cdn.jsdelivr.net/npm/@webwriter/geogebra@2/schemas/construction.schema.json",
  "title": "GeoGebra construction",
  "description": "The construction as edited in the applet or imported; the widget writes it, never write it by hand. It wins over the src attribute, which the widget then removes.",
  "type": "object",
  "properties": {
    "src": {
      "type": "string",
      "pattern": "^data:[^,]*;base64,",
      "description": "The .ggb file (a zip archive) as a base64 data URL: \"data:application/vnd.geogebra.file;base64,…\". A value that does not start with \"data:\" is ignored."
    }
  }
}
```

</details>

**Events:**
- `focus`: Fired when the GeoGebra applet gains focus.
- `ggb-load`: Fired when the GeoGebra applet has loaded; `detail.api` is the applet's GeoGebra API (evalCommand, getBase64, …).

**CSS parts:**
- `applet`: The iframe that holds the GeoGebra applet.

**CSS properties:**
- `--ww-text-color`: Text color of the widget (the note shown when printing without a loaded applet).
- `--ww-font-family`: Font of the widget.
- `--ww-link-color`: Color of the focus ring around the applet.

**Methods:**
- `importConstruction(files)`: Replaces the construction with the first of the given .ggb files (the "Import construction" action).
- `importGgb(file)`: Reads a .ggb file and returns a function that replaces the construction with it; throws for a file that is no zip archive.
- `exportGgb()`: The current construction as a .ggb file, or null when there is none.
- `exportPng()`: A PNG picture of the graphics view, or null while the applet is not loaded.
- `exportSvg()`: An SVG picture of the graphics view, or null while the applet is not loaded or after 8 seconds without an answer.
- `focus(options)`: Focuses the applet's iframe.

**Editing config:** `label: Geogebra-3d` · `importFormats: .ggb` · `exportFormats: .ggb, image/png, image/svg+xml` · `content: text*`

## `WebwriterGeogebraNotes` (`<webwriter-geogebra-notes>`)

GeoGebra Notes (type "notes"): a whiteboard with pen, shapes, text and math input; use it for sketches, handwritten solutions and free notes. Load a saved board with `src` or leave it out for an empty board.

**Shared attributes:** `ggbstyles`, `type`, `width`, `height`, `src`, `bordercolor`, `borderradius`, `enablerightclick`, `enablelabeldrags`, `enableshiftdragzoom`, `showzoombuttons`, `errordialogsactive`, `showmenubar`, `showtoolbar`, `showtoolbarhelp`, `customtoolbar`, `showalgebrainput`, `showreseticon`, `language`, `country`, `appletid`, `allowstylebar`, `randomize`, `randomseed`, `usebrowserforjs`, `showlogging`, `capturingthreshold`, `enablefilefeatures`, `enableundoredo`, `perspective`, `enable3d`, `enablecas`, `algebrainputposition`, `preventfocus`, `scalecontainerclass`, `autoheight`, `allowupscale`, `playbutton`, `scale`, `showanimationbutton`, `showfullscreenbutton`, `showsuggestionbuttons`, `showstarttooltip`, `rounding`, `buttonshadows`, `buttonrounding`, `buttonbordercolor`, `editorbackgroundcolor`, `editorforegroundcolor`, `textmode`, `showkeyboardonfocus`, `keyboardtype`, `transparentgraphics`, `disabledjavascript`, `detachedkeyboardparent` (see Shared attributes).

**Data block:** The edited or imported construction.

<details>
<summary>JSON Schema</summary>

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "$id": "https://cdn.jsdelivr.net/npm/@webwriter/geogebra@2/schemas/construction.schema.json",
  "title": "GeoGebra construction",
  "description": "The construction as edited in the applet or imported; the widget writes it, never write it by hand. It wins over the src attribute, which the widget then removes.",
  "type": "object",
  "properties": {
    "src": {
      "type": "string",
      "pattern": "^data:[^,]*;base64,",
      "description": "The .ggb file (a zip archive) as a base64 data URL: \"data:application/vnd.geogebra.file;base64,…\". A value that does not start with \"data:\" is ignored."
    }
  }
}
```

</details>

**Events:**
- `focus`: Fired when the GeoGebra applet gains focus.
- `ggb-load`: Fired when the GeoGebra applet has loaded; `detail.api` is the applet's GeoGebra API (evalCommand, getBase64, …).

**CSS parts:**
- `applet`: The iframe that holds the GeoGebra applet.

**CSS properties:**
- `--ww-text-color`: Text color of the widget (the note shown when printing without a loaded applet).
- `--ww-font-family`: Font of the widget.
- `--ww-link-color`: Color of the focus ring around the applet.

**Methods:**
- `importConstruction(files)`: Replaces the construction with the first of the given .ggb files (the "Import construction" action).
- `importGgb(file)`: Reads a .ggb file and returns a function that replaces the construction with it; throws for a file that is no zip archive.
- `exportGgb()`: The current construction as a .ggb file, or null when there is none.
- `exportPng()`: A PNG picture of the graphics view, or null while the applet is not loaded.
- `exportSvg()`: An SVG picture of the graphics view, or null while the applet is not loaded or after 8 seconds without an answer.
- `focus(options)`: Focuses the applet's iframe.

**Editing config:** `label: Geogebra Notes` · `importFormats: .ggb` · `exportFormats: .ggb, image/png, image/svg+xml` · `content: text*`

## `WebwriterGeogebraScientific` (`<webwriter-geogebra-scientific>`)

GeoGebra Scientific Calculator (type "scientific"): a calculator for fractions, powers, roots, trigonometry and logarithms; use it when learners need a calculator but no graphs or constructions. It is normally used without `src`.

**Shared attributes:** `ggbstyles`, `type`, `width`, `height`, `src`, `bordercolor`, `borderradius`, `enablerightclick`, `enablelabeldrags`, `enableshiftdragzoom`, `showzoombuttons`, `errordialogsactive`, `showmenubar`, `showtoolbar`, `showtoolbarhelp`, `customtoolbar`, `showalgebrainput`, `showreseticon`, `language`, `country`, `appletid`, `allowstylebar`, `randomize`, `randomseed`, `usebrowserforjs`, `showlogging`, `capturingthreshold`, `enablefilefeatures`, `enableundoredo`, `perspective`, `enable3d`, `enablecas`, `algebrainputposition`, `preventfocus`, `scalecontainerclass`, `autoheight`, `allowupscale`, `playbutton`, `scale`, `showanimationbutton`, `showfullscreenbutton`, `showsuggestionbuttons`, `showstarttooltip`, `rounding`, `buttonshadows`, `buttonrounding`, `buttonbordercolor`, `editorbackgroundcolor`, `editorforegroundcolor`, `textmode`, `showkeyboardonfocus`, `keyboardtype`, `transparentgraphics`, `disabledjavascript`, `detachedkeyboardparent` (see Shared attributes).

**Data block:** The edited or imported construction.

<details>
<summary>JSON Schema</summary>

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "$id": "https://cdn.jsdelivr.net/npm/@webwriter/geogebra@2/schemas/construction.schema.json",
  "title": "GeoGebra construction",
  "description": "The construction as edited in the applet or imported; the widget writes it, never write it by hand. It wins over the src attribute, which the widget then removes.",
  "type": "object",
  "properties": {
    "src": {
      "type": "string",
      "pattern": "^data:[^,]*;base64,",
      "description": "The .ggb file (a zip archive) as a base64 data URL: \"data:application/vnd.geogebra.file;base64,…\". A value that does not start with \"data:\" is ignored."
    }
  }
}
```

</details>

**Events:**
- `focus`: Fired when the GeoGebra applet gains focus.
- `ggb-load`: Fired when the GeoGebra applet has loaded; `detail.api` is the applet's GeoGebra API (evalCommand, getBase64, …).

**CSS parts:**
- `applet`: The iframe that holds the GeoGebra applet.

**CSS properties:**
- `--ww-text-color`: Text color of the widget (the note shown when printing without a loaded applet).
- `--ww-font-family`: Font of the widget.
- `--ww-link-color`: Color of the focus ring around the applet.

**Methods:**
- `importConstruction(files)`: Replaces the construction with the first of the given .ggb files (the "Import construction" action).
- `importGgb(file)`: Reads a .ggb file and returns a function that replaces the construction with it; throws for a file that is no zip archive.
- `exportGgb()`: The current construction as a .ggb file, or null when there is none.
- `exportPng()`: A PNG picture of the graphics view, or null while the applet is not loaded.
- `exportSvg()`: An SVG picture of the graphics view, or null while the applet is not loaded or after 8 seconds without an answer.
- `focus(options)`: Focuses the applet's iframe.

**Editing config:** `label: Geogebra Scientific` · `importFormats: .ggb` · `exportFormats: .ggb, image/png, image/svg+xml` · `content: text*`

## `WebwriterGeogebraClassic` (`<webwriter-geogebra-classic>`)

GeoGebra Classic (type "classic"): the full app with algebra, graphics, spreadsheet and CAS views; use it to pick the views of a blank app (`perspective`), for graphs with an algebra view, or for a material whose app you do not know. Load a construction with `src` or leave it out for a blank app.

**Shared attributes:** `ggbstyles`, `type`, `width`, `height`, `src`, `bordercolor`, `borderradius`, `enablerightclick`, `enablelabeldrags`, `enableshiftdragzoom`, `showzoombuttons`, `errordialogsactive`, `showmenubar`, `showtoolbar`, `showtoolbarhelp`, `customtoolbar`, `showalgebrainput`, `showreseticon`, `language`, `country`, `appletid`, `allowstylebar`, `randomize`, `randomseed`, `usebrowserforjs`, `showlogging`, `capturingthreshold`, `enablefilefeatures`, `enableundoredo`, `perspective`, `enable3d`, `enablecas`, `algebrainputposition`, `preventfocus`, `scalecontainerclass`, `autoheight`, `allowupscale`, `playbutton`, `scale`, `showanimationbutton`, `showfullscreenbutton`, `showsuggestionbuttons`, `showstarttooltip`, `rounding`, `buttonshadows`, `buttonrounding`, `buttonbordercolor`, `editorbackgroundcolor`, `editorforegroundcolor`, `textmode`, `showkeyboardonfocus`, `keyboardtype`, `transparentgraphics`, `disabledjavascript`, `detachedkeyboardparent` (see Shared attributes).

**Data block:** The edited or imported construction.

<details>
<summary>JSON Schema</summary>

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "$id": "https://cdn.jsdelivr.net/npm/@webwriter/geogebra@2/schemas/construction.schema.json",
  "title": "GeoGebra construction",
  "description": "The construction as edited in the applet or imported; the widget writes it, never write it by hand. It wins over the src attribute, which the widget then removes.",
  "type": "object",
  "properties": {
    "src": {
      "type": "string",
      "pattern": "^data:[^,]*;base64,",
      "description": "The .ggb file (a zip archive) as a base64 data URL: \"data:application/vnd.geogebra.file;base64,…\". A value that does not start with \"data:\" is ignored."
    }
  }
}
```

</details>

**Events:**
- `focus`: Fired when the GeoGebra applet gains focus.
- `ggb-load`: Fired when the GeoGebra applet has loaded; `detail.api` is the applet's GeoGebra API (evalCommand, getBase64, …).

**CSS parts:**
- `applet`: The iframe that holds the GeoGebra applet.

**CSS properties:**
- `--ww-text-color`: Text color of the widget (the note shown when printing without a loaded applet).
- `--ww-font-family`: Font of the widget.
- `--ww-link-color`: Color of the focus ring around the applet.

**Methods:**
- `importConstruction(files)`: Replaces the construction with the first of the given .ggb files (the "Import construction" action).
- `importGgb(file)`: Reads a .ggb file and returns a function that replaces the construction with it; throws for a file that is no zip archive.
- `exportGgb()`: The current construction as a .ggb file, or null when there is none.
- `exportPng()`: A PNG picture of the graphics view, or null while the applet is not loaded.
- `exportSvg()`: An SVG picture of the graphics view, or null while the applet is not loaded or after 8 seconds without an answer.
- `focus(options)`: Focuses the applet's iframe.

**Editing config:** `label: Geogebra Classic` · `importFormats: .ggb` · `exportFormats: .ggb, image/png, image/svg+xml` · `content: text*`

## Shared attributes
Shared by `<webwriter-geogebra>`, `<webwriter-geogebra-geometry>`, `<webwriter-geogebra-3d>`, `<webwriter-geogebra-notes>`, `<webwriter-geogebra-scientific>`, `<webwriter-geogebra-classic>`:

| Name (Attribute Name) | Type | Description | Default |
| :-- | :-- | :-- | :-- |
| `ggbstyles` | `string` | Advanced: CSS text injected into the applet's iframe. It replaces the default rules, which align the app header (and on `<webwriter-geogebra>` also hide undo/redo). Usually leave unset. | - |
| `type` | `"classic" \| "geometry" \| "3d" \| "suite" \| "evaluator" \| "scientific" \| "notes"` | The GeoGebra app. Each tag sets its own (see its description; the listed default is the classic tag's). Set it only to switch apps, e.g. to "evaluator": the equation editor, a math input field. | `"classic"` |
| `width` | `number` | Initial applet width in pixels. The widget then fits the applet to its container (300 to 2100 px wide, 16:9), so this does not set the displayed size. | `800` |
| `height` | `number` | Initial applet height in pixels. Like `width`, it does not set the displayed size (16:9, at least 18rem high). | `450` |
| `src` | `string \| undefined` | Construction to load: "ggbid:<id>" for the material at geogebra.org/m/<id>, or the URL of a .ggb file. Leave out for a blank app. Edits and imports go to the data block instead. | - |
| `bordercolor` | `string` | Color of the border line around the applet, e.g. "#cccccc". | `"gray"` |
| `borderradius` | `number` | Corner radius of the applet border in pixels. | `1` |
| `enablerightclick` | `"true" \| "false"` | Whether right-click opens context menus and object properties; "false" also turns off some shortcuts such as Delete. | `true` |
| `enablelabeldrags` | `"true" \| "false"` | Whether learners can drag object labels. | `true` |
| `enableshiftdragzoom` | `"true" \| "false"` | Whether learners can pan (Shift or Ctrl + drag) and zoom (Shift or Ctrl + wheel) the graphics view; "false" turns off moving and zooming the view altogether, so the visible area stays fixed. Hide the zoom buttons too, with `showzoombuttons="false"`. | `true` |
| `showzoombuttons` | `"true" \| "false"` | Whether zoom in, zoom out and home buttons appear in the graphics view. | `true` |
| `errordialogsactive` | `"true" \| "false"` | Whether invalid input shows an error dialog. | `true` |
| `showmenubar` | `"true" \| "false"` | Whether GeoGebra's menu bar is shown. | `false` |
| `showtoolbar` | `"true" \| "false"` | Whether the toolbar with the construction tools is shown; `customtoolbar` chooses its tools. | `true` |
| `showtoolbarhelp` | `"true" \| "false"` | Whether a help text for the selected tool appears next to the toolbar. | `false` |
| `customtoolbar` | `string \| undefined` | Tools in the toolbar: GeoGebra tool numbers, spaces between tools of one menu, "\|" before the next menu, "," a separator in a menu. "0 \| 1 \| 15 \| 10" gives Move, Point, Segment, Circle. Overrides the file's toolbar. | - |
| `showalgebrainput` | `"true" \| "false"` | Whether the input line is shown, where learners type objects and commands such as f(x) = x^2 or Circle(A, 3). | `true` |
| `showreseticon` | `"true" \| "false"` | Whether an icon in the upper right corner resets the applet to the construction it loaded with. | `false` |
| `language` | `string \| undefined` | Applet language as an ISO 639-1 code such as "de". Usually leave out: the applet follows the nearest lang attribute, i.e. the document language. | - |
| `country` | `string \| undefined` | ISO 3166 country code such as "AT" for a regional variant of the language. Left out, it is the region of the document language (none when `language` is set). | - |
| `appletid` | `string \| undefined` | Id passed to GeoGebra as the applet id (the argument of ggbOnInit). Usually leave out. | - |
| `allowstylebar` | `"true" \| "false"` | Whether the style bar (color, line style and label of the selected object) can be shown. | `false` |
| `randomize` | `"true" \| "false"` | Whether random numbers in the construction are drawn anew on each load; "false" keeps the saved values. | `true` |
| `randomseed` | `number \| undefined` | Integer seed for random numbers, so that every load draws the same values. | - |
| `usebrowserforjs` | `"true" \| "false"` | Advanced: "true" ignores the scripts saved in the construction (ggbOnInit and object update scripts); "false" runs them. | `false` |
| `showlogging` | `"true" \| "false"` | Whether GeoGebra writes log messages to the browser console. | `false` |
| `capturingthreshold` | `number` | How easily pointer and touch select and drag objects; larger values (4 or 5) make it easier. | `3` |
| `enablefilefeatures` | `"true" \| "false"` | Whether the menu offers saving, opening, sign-in and saving settings; matters only with `showmenubar`. `<webwriter-geogebra>` defaults to "false". | `true` |
| `enableundoredo` | `"true" \| "false"` | No effect yet: the widget does not pass it to GeoGebra. Undo and redo show with the toolbar, except on `<webwriter-geogebra>`, whose `ggbstyles` hide them. | `true` |
| `perspective` | `string \| undefined` | Views of a blank app (without `src`), as GeoGebra perspective letters: A algebra, G graphics, D graphics 2, T 3D graphics, S spreadsheet, C CAS, B probability, L construction protocol; e.g. "AG". | - |
| `enable3d` | `"true" \| "false"` | Whether 3D graphics are available; "false" removes them, e.g. for a test. Left out, the app decides. | - |
| `enablecas` | `"true" \| "false"` | Whether the CAS (symbolic algebra: Solve, Factor, …) is available; "false" turns it off, e.g. for a test. Left out, the app decides. | - |
| `algebrainputposition` | `"algebra" \| "top" \| "bottom" \| undefined` | Where the input line appears: "algebra" inside the algebra view, "top" or "bottom" of the applet. Left out, the construction decides. | - |
| `preventfocus` | `"true" \| "false"` | Whether the applet must not take the focus when it starts. | `false` |
| `scalecontainerclass` | `string \| undefined` | GeoGebra's scaling container (a CSS class). Leave out: the widget already fits the applet to its container. | - |
| `autoheight` | `"true" \| "false"` | Only with `scalecontainerclass`: whether GeoGebra computes the height from the width. | `true` |
| `allowupscale` | `"true" \| "false"` | Only with `scalecontainerclass`: whether GeoGebra may scale the applet up. | `false` |
| `playbutton` | `"true" \| "false"` | Whether a preview image with a play button stands in for the applet until a learner clicks it. | `false` |
| `scale` | `number` | Scale factor of the whole applet, texts and buttons included; 2 doubles it. | `1` |
| `showanimationbutton` | `"true" \| "false"` | Whether a play/pause button for animations (e.g. animated sliders) is shown in the graphics view. | `false` |
| `showfullscreenbutton` | `"true" \| "false"` | Whether a fullscreen button is shown. | `true` |
| `showsuggestionbuttons` | `"true" \| "false"` | Whether suggestion buttons (special points, solve) appear in the algebra view. | `false` |
| `showstarttooltip` | `"true" \| "false"` | Whether GeoGebra's welcome tooltip appears at the start. | `false` |
| `rounding` | `string \| undefined` | Displayed precision: decimal places, or significant digits with "s" ("2" rounds to 2 decimal places, "4s" to 4 significant digits). Left out, the construction decides. | - |
| `buttonshadows` | `"true" \| "false"` | Whether buttons in the graphics view have shadows. | `false` |
| `buttonrounding` | `number` | Corner radius of buttons in the graphics view, relative to half their height (radius = value × height / 2). | `0.2` |
| `buttonbordercolor` | `string \| undefined` | Border color of buttons in the graphics view, e.g. "#000000". Left out: black on white buttons, otherwise a shade darker than the button. | - |
| `editorbackgroundcolor` | `string \| undefined` | Background color of the equation editor (type "evaluator" only), e.g. "#ffffff". | - |
| `editorforegroundcolor` | `string \| undefined` | Text color of the equation editor (type "evaluator" only), e.g. "#000000". | - |
| `textmode` | `"true" \| "false"` | Whether the equation editor (type "evaluator") starts in text mode. | `false` |
| `showkeyboardonfocus` | `"true" \| "false"` | Whether the on-screen keyboard opens when an input is focused: "true" always, "false" never. Left out: always in the equation editor, otherwise until the learner closes it. | - |
| `keyboardtype` | `"scientific" \| "normal" \| "notes" \| undefined` | On-screen keyboard of the equation editor (type "evaluator"): "scientific", "normal" or "notes". | - |
| `transparentgraphics` | `"true" \| "false"` | Whether the graphics views have a transparent background. | `false` |
| `disabledjavascript` | `"true" \| "false"` | Whether JavaScript saved in the construction is blocked. | `false` |
| `detachedkeyboardparent` | `string \| undefined` | CSS selector of an element to hold the on-screen keyboard. Leave out: the applet runs in the widget's own iframe. | - |

*Attributes configure a widget in HTML; properties, methods and events are its JavaScript API. Editing config describes how [WebWriter](https://webwriter.app) treats the widget.*
<!-- webwriter:reference:end -->

---
*Generated with @webwriter/build@1.16.0*
