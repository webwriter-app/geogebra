import {customElement} from "lit/decorators.js"
import { GeogebraApp } from "../components/geogebra-app"

/**
 * GeoGebra Notes (type "notes"): a whiteboard with pen, shapes, text and math input; use it for sketches, handwritten solutions and free notes. Load a saved board with `src` or leave it out for an empty board.
 */
@customElement("webwriter-geogebra-notes")
export class WebwriterGeogebraNotes extends GeogebraApp {
  constructor() {
    super()
    this.type = "notes" as const
  }
}