import {css} from "lit"
import {customElement} from "lit/decorators.js"
import { GeogebraApp } from "../components/geogebra-app"

/**
 * GeoGebra Calculator Suite (type "suite"): learners switch between GeoGebra's graphing, geometry, 3D and CAS calculators in one applet; use it for open exploration. Load a construction with `src` or leave it out for a blank app.
 *
 * Unlike the other tags, it has no undo and redo buttons (its `ggbstyles` hide them) and `enablefilefeatures` defaults to "false".
 */
@customElement("webwriter-geogebra")
export class WebwriterGeogebra extends GeogebraApp {
  constructor() {
    super()
    this.type = "suite" as const
    this.enableFileFeatures = false
    this.enableUndoRedo = false
  
    this.ggbStyles = css`
      .button.undo, .button.redo {
        display: none !important;
      }

      .GeoGebraFrame .toolbar .header-open-landscape .center, .GeoGebraFrame .toolbar .header-close-landscape .center {
        top: 0 !important;
      }
    `.cssText
  }
}