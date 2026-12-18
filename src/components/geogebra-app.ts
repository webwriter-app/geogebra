import { checkFileSize } from "@webwriter/widget/messages/shared"
import { LitElementWw } from "@webwriter/lit"
import { localizer } from "@webwriter/lit/localize"
import { jsonData } from "@webwriter/lit/data"
import type { MsgFn } from "@lit/localize"
import { sourceLocale, targetLocales } from "../../localization/generated/locale-codes"
import {html, css, type PropertyValues} from "lit"
import {property, state} from "lit/decorators.js"
import {keyed} from "lit/directives/keyed.js"

import {geogebraAppStyles} from "./geogebra-app.styles"
import { booleanAttributeConverter } from "../model/boolean-attribute-converter"
import type { GeogebraAPI } from "../model/geogebra-api"
import { geogebraOptions } from "../model/geogebra-options"
import { appletParameters, passThroughParameters, passThroughParametersAfterLocale } from "../model/geogebra-parameters"
import { base64ToBytes, bytesToBase64, dataUrlPayload, ggbDataUrl, GGB_MEDIA_TYPE, isGgbArchive } from "../model/ggb-file"

const appletSettings = new Set<PropertyKey>([
  ...passThroughParameters,
  ...passThroughParametersAfterLocale,
  "appletId", "type", "lang", "language", "country", "ggbStyles",
])

export type { GeogebraAPI }

declare global {
  interface HTMLElementEventMap {
    "ggb-load": CustomEvent<{api: GeogebraAPI}>
  }
}

/**
 * The applet runs in an iframe and handles keyboard, pointer and touch input itself. The widget resizes it with its container (300 to 2100 px):
 * the applet fills the iframe (16:9, at least 18rem high), so `width` and `height` only set its size before the first resize.
 *
 * Theme: the host takes `--ww-text-color` and `--ww-font-family`; the focus ring uses `--ww-link-color`. The applet's own content is not themed.
 *
 * Conversions: a `.ggb` file replaces the construction (import) and the current construction downloads as `.ggb` (export).
 * `image/png` and `image/svg+xml` export the picture of the graphics view; both need the loaded applet and are lossy
 * (no construction steps, no algebra view). The 3D view cannot export SVG and Scientific cannot export PNG.
 * A file that is no zip archive is refused before the widget changes.
 *
 * @data {schemas/construction.schema.json} - The edited or imported construction.
 * @part applet - The iframe that holds the GeoGebra applet.
 * @cssprop --ww-text-color - Text color of the widget (the note shown when printing without a loaded applet).
 * @cssprop --ww-font-family - Font of the widget.
 * @cssprop --ww-link-color - Color of the focus ring around the applet.
 * @fires focus - Fired when the GeoGebra applet gains focus.
 * @fires ggb-load - Fired when the GeoGebra applet has loaded; `detail.api` is the applet's GeoGebra API (evalCommand, getBase64, …).
 */
export class GeogebraApp extends LitElementWw {
  static shadowRootOptions = {...LitElementWw.shadowRootOptions, delegatesFocus: true}
  static styles = geogebraAppStyles

  get options() {
    return {
      ...geogebraOptions(this),
      exportGgb: { type: "button" as const, disabled: !this.api && !dataUrlPayload(this.src), label: { _: "Export GeoGebra", de: "GeoGebra exportieren" } },
      exportPng: { type: "button" as const, disabled: !this.api || this.type === "scientific", label: { _: "Export PNG", de: "PNG exportieren" } },
      exportSvg: { type: "button" as const, disabled: !this.api || this.type === "3d", label: { _: "Export SVG", de: "SVG exportieren" } },
      importConstruction: {
        type: "file" as const, accept: ".ggb", multiple: false,
        label: {_: this.msg("Import construction")},
      },
    }
  }

  // The labels of the options are computed with msg, so the editor reads them again after a language change.
  protected readonly localize = localizer(this, {
    sourceLocale,
    targetLocales,
    load: (locale) => import(`../../localization/generated/${locale}.ts`),
    drawer: true,
  })

  readonly msg: MsgFn = this.localize.msg

  // The embedded construction is the "src" key of the JSON data block.
  #data = jsonData<{src?: string}>(this, {
    defaults: {},
    changed: ({src}) => {
      if (typeof src === "string" && src.startsWith("data:")) this.src = src
      else if (this.src?.startsWith("data:")) this.src = undefined
    },
  })

  /**
   * Advanced: CSS text injected into the applet's iframe. It replaces the default rules, which align the app header (and on `<webwriter-geogebra>` also hide undo/redo). Usually leave unset.
   */
  @property({type: String})
  accessor ggbStyles: string = css`
    .GeoGebraFrame .toolbar .header-open-landscape .center, .GeoGebraFrame .toolbar .header-close-landscape .center {
      top: 0 !important;
    }
  `.cssText

  /**
   * The GeoGebra app. Each tag sets its own (see its description; the listed default is the classic tag's). Set it only to switch apps, e.g. to "evaluator": the equation editor, a math input field.
   */
  @property({type: String, attribute: true, reflect: true})
  accessor type: "classic" | "geometry" | "3d" | "suite" | "evaluator" | "scientific" | "notes" = "classic"

  /**
   * Initial applet width in pixels. The widget then fits the applet to its container (300 to 2100 px wide, 16:9), so this does not set the displayed size.
   */
  @property({type: Number, attribute: true, reflect: true})
  accessor width: number = 800

  /**
   * Initial applet height in pixels. Like `width`, it does not set the displayed size (16:9, at least 18rem high).
   */
  @property({type: Number, attribute: true, reflect: true})
  accessor height: number = 450

  /**
   * Construction to load: "ggbid:<id>" for the material at geogebra.org/m/<id>, or the URL of a .ggb file. Leave out for a blank app. Edits and imports go to the data block instead.
   */
  @property({type: String, attribute: true, reflect: true, converter: {
    fromAttribute: (value: string | null) => value,
    toAttribute: (value: string | null) => value?.startsWith("data:") ? null : value,
  }})
  accessor src: string | undefined

  /**
   * Color of the border line around the applet, e.g. "#cccccc".
   */
  @property({type: String, attribute: true, reflect: true})
  accessor borderColor: string = "gray"

  /**
   * Corner radius of the applet border in pixels.
   */
  @property({type: Number, attribute: true, reflect: true})
  accessor borderRadius: number = 1

  /**
   * Whether right-click opens context menus and object properties; "false" also turns off some shortcuts such as Delete.
   * @type {"true" | "false"}
   */
  @property({type: Boolean, attribute: true, reflect: true, converter: booleanAttributeConverter})
  accessor enableRightClick = true

  /**
   * Whether learners can drag object labels.
   * @type {"true" | "false"}
   */
  @property({type: Boolean, attribute: true, reflect: true, converter: booleanAttributeConverter})
  accessor enableLabelDrags = true

  /**
   * Whether learners can pan (Shift or Ctrl + drag) and zoom (Shift or Ctrl + wheel) the graphics view; "false" turns off moving and zooming the view altogether, so the visible area stays fixed. Hide the zoom buttons too, with `showzoombuttons="false"`.
   * @type {"true" | "false"}
   */
  @property({type: Boolean, attribute: true, reflect: true, converter: booleanAttributeConverter})
  accessor enableShiftDragZoom = true

  /**
   * Whether zoom in, zoom out and home buttons appear in the graphics view.
   * @type {"true" | "false"}
   */
  @property({type: Boolean, attribute: true, reflect: true, converter: booleanAttributeConverter})
  accessor showZoomButtons = true

  /**
   * Whether invalid input shows an error dialog.
   * @type {"true" | "false"}
   */
  @property({type: Boolean, attribute: true, reflect: true, converter: booleanAttributeConverter})
  accessor errorDialogsActive = true

  /**
   * Whether GeoGebra's menu bar is shown.
   * @type {"true" | "false"}
   */
  @property({type: Boolean, attribute: true, reflect: true, converter: booleanAttributeConverter})
  accessor showMenuBar = false

  /**
   * Whether the toolbar with the construction tools is shown; `customtoolbar` chooses its tools.
   * @type {"true" | "false"}
   */
  @property({type: Boolean, attribute: true, reflect: true, converter: booleanAttributeConverter})
  accessor showToolBar = true

  /**
   * Whether a help text for the selected tool appears next to the toolbar.
   * @type {"true" | "false"}
   */
  @property({type: Boolean, attribute: true, reflect: true, converter: booleanAttributeConverter})
  accessor showToolBarHelp = false

  /**
   * Tools in the toolbar: GeoGebra tool numbers, spaces between tools of one menu, "|" before the next menu, "," a separator in a menu. "0 | 1 | 15 | 10" gives Move, Point, Segment, Circle. Overrides the file's toolbar.
   */
  @property({type: String, attribute: true, reflect: true})
  accessor customToolBar: string | undefined

  /**
   * Whether the input line is shown, where learners type objects and commands such as f(x) = x^2 or Circle(A, 3).
   * @type {"true" | "false"}
   */
  @property({type: Boolean, attribute: true, reflect: true, converter: booleanAttributeConverter})
  accessor showAlgebraInput = true

  /**
   * Whether an icon in the upper right corner resets the applet to the construction it loaded with.
   * @type {"true" | "false"}
   */
  @property({type: Boolean, attribute: true, reflect: true, converter: booleanAttributeConverter})
  accessor showResetIcon = false

  /**
   * Applet language as an ISO 639-1 code such as "de". Usually leave out: the applet follows the nearest lang attribute, i.e. the document language.
   */
  @property({type: String, attribute: true, reflect: true})
  accessor language: string | undefined

  /**
   * ISO 3166 country code such as "AT" for a regional variant of the language. Left out, it is the region of the document language (none when `language` is set).
   */
  @property({type: String, attribute: true, reflect: true})
  accessor country: string | undefined

  /**
   * Id passed to GeoGebra as the applet id (the argument of ggbOnInit). Usually leave out.
   */
  @property({type: String, attribute: true, reflect: true})
  accessor appletId: string | undefined

  /**
   * Whether the style bar (color, line style and label of the selected object) can be shown.
   * @type {"true" | "false"}
   */
  @property({type: Boolean, attribute: true, reflect: true, converter: booleanAttributeConverter})
  accessor allowStyleBar = false

  /**
   * Whether random numbers in the construction are drawn anew on each load; "false" keeps the saved values.
   * @type {"true" | "false"}
   */
  @property({type: Boolean, attribute: true, reflect: true, converter: booleanAttributeConverter})
  accessor randomize = true

  /**
   * Integer seed for random numbers, so that every load draws the same values.
   */
  @property({type: Number, attribute: true, reflect: true})
  accessor randomSeed: number | undefined

  /**
   * Advanced: "true" ignores the scripts saved in the construction (ggbOnInit and object update scripts); "false" runs them.
   * @type {"true" | "false"}
   */
  @property({type: Boolean, attribute: true, reflect: true, converter: booleanAttributeConverter})
  accessor useBrowserForJs = false

  /**
   * Whether GeoGebra writes log messages to the browser console.
   * @type {"true" | "false"}
   */
  @property({type: Boolean, attribute: true, reflect: true, converter: booleanAttributeConverter})
  accessor showLogging = false

  /**
   * How easily pointer and touch select and drag objects; larger values (4 or 5) make it easier.
   */
  @property({type: Number, attribute: true, reflect: true})
  accessor capturingThreshold = 3

  /**
   * Whether the menu offers saving, opening, sign-in and saving settings; matters only with `showmenubar`. `<webwriter-geogebra>` defaults to "false".
   * @type {"true" | "false"}
   */
  @property({type: Boolean, attribute: true, reflect: true, converter: booleanAttributeConverter})
  accessor enableFileFeatures = true

  /**
   * No effect yet: the widget does not pass it to GeoGebra. Undo and redo show with the toolbar, except on `<webwriter-geogebra>`, whose `ggbstyles` hide them.
   * @type {"true" | "false"}
   */
  @property({type: Boolean, attribute: true, reflect: true, converter: booleanAttributeConverter})
  accessor enableUndoRedo = true

  /**
   * Views of a blank app (without `src`), as GeoGebra perspective letters: A algebra, G graphics, D graphics 2, T 3D graphics, S spreadsheet, C CAS, B probability, L construction protocol; e.g. "AG".
   */
  @property({type: String, attribute: true, reflect: true})
  accessor perspective: string | undefined

  /**
   * Whether 3D graphics are available; "false" removes them, e.g. for a test. Left out, the app decides.
   * @type {"true" | "false"}
   */
  @property({type: Boolean, attribute: true, reflect: true, converter: booleanAttributeConverter})
  accessor enable3d: boolean | undefined

  /**
   * Whether the CAS (symbolic algebra: Solve, Factor, …) is available; "false" turns it off, e.g. for a test. Left out, the app decides.
   * @type {"true" | "false"}
   */
  @property({type: Boolean, attribute: true, reflect: true, converter: booleanAttributeConverter})
  accessor enableCAS: boolean | undefined

  /**
   * Where the input line appears: "algebra" inside the algebra view, "top" or "bottom" of the applet. Left out, the construction decides.
   */
  @property({type: String, attribute: true, reflect: true})
  accessor algebraInputPosition: "algebra" | "top" | "bottom" | undefined

  /**
   * Whether the applet must not take the focus when it starts.
   * @type {"true" | "false"}
   */
  @property({type: Boolean, attribute: true, reflect: true, converter: booleanAttributeConverter})
  accessor preventFocus = false

  /**
   * GeoGebra's scaling container (a CSS class). Leave out: the widget already fits the applet to its container.
   */
  @property({type: String, attribute: true, reflect: true})
  accessor scaleContainerClass: string | undefined

  /**
   * Only with `scalecontainerclass`: whether GeoGebra computes the height from the width.
   * @type {"true" | "false"}
   */
  @property({type: Boolean, attribute: true, reflect: true, converter: booleanAttributeConverter})
  accessor autoHeight = true

  /**
   * Only with `scalecontainerclass`: whether GeoGebra may scale the applet up.
   * @type {"true" | "false"}
   */
  @property({type: Boolean, attribute: true, reflect: true, converter: booleanAttributeConverter})
  accessor allowUpscale = false

  /**
   * Whether a preview image with a play button stands in for the applet until a learner clicks it.
   * @type {"true" | "false"}
   */
  @property({type: Boolean, attribute: true, reflect: true, converter: booleanAttributeConverter})
  accessor playButton = false

  /**
   * Scale factor of the whole applet, texts and buttons included; 2 doubles it.
   */
  @property({type: Number, attribute: true, reflect: true})
  accessor scale = 1

  /**
   * Whether a play/pause button for animations (e.g. animated sliders) is shown in the graphics view.
   * @type {"true" | "false"}
   */
  @property({type: Boolean, attribute: true, reflect: true, converter: booleanAttributeConverter})
  accessor showAnimationButton = false

  /**
   * Whether a fullscreen button is shown.
   * @type {"true" | "false"}
   */
  @property({type: Boolean, attribute: true, reflect: true, converter: booleanAttributeConverter})
  accessor showFullscreenButton = true

  /**
   * Whether suggestion buttons (special points, solve) appear in the algebra view.
   * @type {"true" | "false"}
   */
  @property({type: Boolean, attribute: true, reflect: true, converter: booleanAttributeConverter})
  accessor showSuggestionButtons = false

  /**
   * Whether GeoGebra's welcome tooltip appears at the start.
   * @type {"true" | "false"}
   */
  @property({type: Boolean, attribute: true, reflect: true, converter: booleanAttributeConverter})
  accessor showStartTooltip = false

  /**
   * Displayed precision: decimal places, or significant digits with "s" ("2" rounds to 2 decimal places, "4s" to 4 significant digits). Left out, the construction decides.
   */
  @property({type: String, attribute: true, reflect: true})
  accessor rounding: string | undefined

  /**
   * Whether buttons in the graphics view have shadows.
   * @type {"true" | "false"}
   */
  @property({type: Boolean, attribute: true, reflect: true, converter: booleanAttributeConverter})
  accessor buttonShadows = false

  /**
   * Corner radius of buttons in the graphics view, relative to half their height (radius = value × height / 2).
   */
  @property({type: Number, attribute: true, reflect: true})
  accessor buttonRounding = 0.2

  /**
   * Border color of buttons in the graphics view, e.g. "#000000". Left out: black on white buttons, otherwise a shade darker than the button.
   */
  @property({type: String, attribute: true, reflect: true})
  accessor buttonBorderColor: string | undefined

  /**
   * Background color of the equation editor (type "evaluator" only), e.g. "#ffffff".
   */
  @property({type: String, attribute: true, reflect: true})
  accessor editorBackgroundColor: string | undefined

  /**
   * Text color of the equation editor (type "evaluator" only), e.g. "#000000".
   */
  @property({type: String, attribute: true, reflect: true})
  accessor editorForegroundColor: string | undefined

  /**
   * Whether the equation editor (type "evaluator") starts in text mode.
   * @type {"true" | "false"}
   */
  @property({type: Boolean, attribute: true, reflect: true, converter: booleanAttributeConverter})
  accessor textmode = false

  /**
   * Whether the on-screen keyboard opens when an input is focused: "true" always, "false" never. Left out: always in the equation editor, otherwise until the learner closes it.
   * @type {"true" | "false"}
   */
  @property({type: Boolean, attribute: true, reflect: true, converter: booleanAttributeConverter})
  accessor showKeyboardOnFocus: boolean | undefined

  /**
   * On-screen keyboard of the equation editor (type "evaluator"): "scientific", "normal" or "notes".
   */
  @property({type: String, attribute: true, reflect: true})
  accessor keyboardType: "scientific" | "normal" | "notes" | undefined

  /**
   * Whether the graphics views have a transparent background.
   * @type {"true" | "false"}
   */
  @property({type: Boolean, attribute: true, reflect: true, converter: booleanAttributeConverter})
  accessor transparentGraphics = false

  /**
   * Whether JavaScript saved in the construction is blocked.
   * @type {"true" | "false"}
   */
  @property({type: Boolean, attribute: true, reflect: true, converter: booleanAttributeConverter})
  accessor disabledJavaScript = false

  /**
   * CSS selector of an element to hold the on-screen keyboard. Leave out: the applet runs in the widget's own iframe.
   */
  @property({type: String, attribute: true, reflect: true})
  accessor detachedKeyboardParent: string | undefined

  /**
   * Used to force reset of the applet. Increment this property to reset the applet.
   * @internal
   */
  @property({type: Number})
  protected accessor resetKey: number = 0

  // A map of parameter names to their corresponding update functions in the GeoGebra API
  private paramUpdateMap?: Map<string, (value: never) => void>

  private api?: GeogebraAPI
  private listeners?: AbortController
  private srcFrame = 0
  @state()
  private accessor ready = false
  @state()
  private accessor unavailable = false

  private resizer?: ResizeObserver
  private resizeFrame = 0
  private updatingGgb = false

  private get ggbProperties() {
    return appletParameters(this, this.lang, sourceLocale)
  }

  connectedCallback(): void {
    super.connectedCallback()
    this.listeners = new AbortController()
    this.ownerDocument.defaultView?.addEventListener("online", () => {
      if (!this.unavailable) return
      this.unavailable = false
      this.resetKey++
    }, {signal: this.listeners.signal})
    this.addEventListener("ggb-load", (e) => {
      const api = e.detail.api
      this.api = api
      this.unavailable = false
      this.ready = true
      this.observeSize()
      api.registerAddListener(this.updateSrc)
      api.registerClearListener(this.updateSrc)
      api.registerUpdateListener(this.updateSrc)
      api.registerRenameListener(this.updateSrc)
      api.registerRemoveListener(this.updateSrc)

      // showMenuBar is not updated live, because showMenuBar(false) does not work.
      this.paramUpdateMap = new Map<string, (value: never) => void>([
        ["width", api.setWidth],
        ["height", api.setHeight],
        ["enableRightClick", api.enableRightClick],
        ["enableLabelDrags", api.enableLabelDrags],
        ["enableShiftDragZoom", api.enableShiftDragZoom],
        ["errorDialogsActive", api.setErrorDialogsActive],
        ["showToolBar", api.showToolBar],
        ["customToolBar", api.setCustomToolBar],
        ["showAlgebraInput", api.showAlgebraInput],
        ["showResetIcon", api.showResetIcon],
        ["perspective", api.setPerspective],
        ["enable3d", api.enable3D],
        ["enableCAS", api.enableCAS],
        ["rounding", api.setRounding],
      ])
    }, {signal: this.listeners.signal})
  }

  disconnectedCallback(): void {
    super.disconnectedCallback()
    this.listeners?.abort()
    this.resizer?.disconnect()
    this.resizer = undefined
    cancelAnimationFrame(this.resizeFrame)
    this.resizeFrame = 0
    this.ready = false
    if (this.srcFrame) {
      cancelAnimationFrame(this.srcFrame)
      this.writeSrc()
    }
    this.api = undefined
    this.paramUpdateMap = undefined
    this.unavailable = false
  }

  protected updated(changed: PropertyValues<this>): void {
    super.updated(changed)

    if (changed.has("type") || changed.has("src") || (changed as Map<PropertyKey, unknown>).has("ready")) {
      this.dispatchEvent(new Event("optionschange", { bubbles: true, composed: true }))
    }
    if (changed.has("src")) this.#data.set({src: this.src?.startsWith("data:") ? this.src : undefined})

    const api = this.api
    if(!api) {
      this.resetIFrame()
      return
    }
    if (this.paramUpdateMap) {
      let needFullReload = false

      changed.forEach((_, key) => {
        // Saving a construction changes WebWriter's reactive data property. Only applet
        // settings can require reinitialization. Construction changes are handled below.
        if (!appletSettings.has(key)) return
        const updateFunc = this.paramUpdateMap?.get(key.toString())
        if(updateFunc) {
          updateFunc.call(api, this[key as keyof this] as never)
        } else {
          needFullReload = true
        }
      })

      if(needFullReload) {
        this.resetIFrame()
        return
      }
    }

    if(!changed.has("src")) {
      return
    }
    const base64 = this.src?.split(",").at(-1)
    if(this.src && base64 !== api.getBase64()) {
      this.updatingGgb = true
      api.setBase64(base64 ?? "", () => {
        this.updatingGgb = false
      })
    }
    else if(!this.src) {
      this.updatingGgb = true
      api.setBase64("", () => {
        this.updatingGgb = false
      })
    }
  }

  /** Reads a .ggb file and returns a function that replaces the construction with it; throws for a file that is no zip archive. */
  async importConstruction([file]: File[]) {
    await checkFileSize(this, file, 8)
    const bytes = new Uint8Array(await file.arrayBuffer())
    if (!isGgbArchive(bytes)) throw new Error(this.msg("The file is not a GeoGebra construction (.ggb)."))
    const src = ggbDataUrl(bytesToBase64(bytes))
    return () => { this.src = src }
  }

  /** The current construction as a .ggb file, or null when there is none. */
  exportGgb() {
    const base64 = this.api?.getBase64() || dataUrlPayload(this.src)
    if (!base64) return null
    return new File([base64ToBytes(base64) as BlobPart], "construction.ggb", {type: GGB_MEDIA_TYPE})
  }

  /** A PNG picture of the graphics view, or null when the view is unavailable. */
  exportPng() {
    // The scientific calculator has no bitmap graphics view. Its API throws on export.
    if (this.type === "scientific") return null
    const base64 = this.api?.getPNGBase64(1, false, 72)
    if (!base64) return null
    return new File([base64ToBytes(base64) as BlobPart], "construction.png", {type: "image/png"})
  }

  /** An SVG of the active 2D view, or null if unsupported, unavailable or timed out after 8 seconds. */
  exportSvg() {
    const api = this.api
    if (!api || this.type === "3d") return null
    return new Promise<File | null>(resolve => {
      const timeout = setTimeout(() => resolve(null), 8000)
      api.exportSVG((svg: string | null) => {
        clearTimeout(timeout)
        resolve(svg ? new File([svg], "construction.svg", {type: "image/svg+xml"}) : null)
      })
    })
  }

  // Serializing the construction is costly and the applet reports every change of a drag, so it runs once per frame.
  private updateSrc = () => {
    if (this.updatingGgb || !this.api || this.srcFrame) return
    this.srcFrame = requestAnimationFrame(this.writeSrc)
  }

  private writeSrc = () => {
    this.srcFrame = 0
    if(!this.updatingGgb && this.api) {
      this.src = `data:application/vnd.geogebra.file;base64,${this.api.getBase64()}`
    }
  }

  private initializeIFrame(iframe: HTMLIFrameElement) {
    const doc = iframe.contentDocument
    if (!doc || doc.getElementById("ggb-element")) {
      return
    }
    doc.body.style.margin = "0"
    if(this.ggbStyles) {
      const style = doc.createElement("style")
      style.textContent = this.ggbStyles
      doc.head.append(style)
    }
    doc.body.addEventListener("focusin", () => this.dispatchEvent(new FocusEvent("focus", {bubbles: true, composed: true})))
    const ggbEl = doc.createElement("div")
    ggbEl.id = "ggb-element"
    doc.body.append(ggbEl);
    const deployScript = doc.createElement("script")
    deployScript.src = "https://www.geogebra.org/apps/deployggb.js"
    const current = () => this.isConnected && this.renderRoot.querySelector("iframe") === iframe && iframe.contentDocument === doc
    deployScript.addEventListener("error", () => {
      if (current() && !this.ready) this.unavailable = true
    }, {once: true})
    deployScript.addEventListener("load", () => {
      if (!current()) return
      const createScript = doc.createElement("script")
      createScript.textContent = `
        const applet = new GGBApplet({${JSON.stringify(this.ggbProperties).slice(1, -1)}, appletOnLoad: api => document.dispatchEvent(new CustomEvent("ggb-load", {bubbles: true, composed: true, detail: {api}}))})
        applet.inject("ggb-element")
      `
      doc.addEventListener("ggb-load", (e) => {
        if (current()) this.dispatchEvent(new CustomEvent("ggb-load", {bubbles: true, composed: true, detail: (e as CustomEvent<{api: GeogebraAPI}>).detail}))
      }, {once: true})
      doc.body.append(createScript)
    })
    doc.body.append(deployScript)
  }

  // The applet follows the size of the iframe, which follows the container; one resize per frame avoids loops.
  private observeSize() {
    const iframe = this.renderRoot.querySelector("iframe")
    if (!iframe) return
    this.resizer?.disconnect()
    let last = ""
    this.resizer = new ResizeObserver(() => {
      cancelAnimationFrame(this.resizeFrame)
      this.resizeFrame = requestAnimationFrame(() => {
        const {width, height} = iframe.getBoundingClientRect()
        const size = `${Math.round(width)}x${Math.round(height)}`
        if (!this.api || !iframe.isConnected || width < 1 || size === last) return
        last = size
        this.api.setSize(Math.round(width), Math.round(height))
      })
    })
    this.resizer.observe(iframe)
  }

  private resetIFrame() {
    if(!this.api) {
      return
    }

    this.api = undefined
    this.paramUpdateMap = undefined
    this.ready = false
    this.resetKey++
  }

  render() {
    return html`
      <div class="applet" ?data-ready=${this.ready} ?data-unavailable=${this.unavailable}>
      ${keyed(this.resetKey, html`<iframe id="ggb" part="applet" title=${this.msg("GeoGebra applet")} @load=${(e: Event) => this.initializeIFrame(e.target as HTMLIFrameElement)}></iframe>`)}
      <p class="print-note" role="status">${this.msg("Interactive content: open the document online to use the GeoGebra applet.")}</p>
      </div>
    `
  }
}
