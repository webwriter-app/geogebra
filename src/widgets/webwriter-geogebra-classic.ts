import {customElement} from "lit/decorators.js"
import { GeogebraApp } from "../components/geogebra-app"

/**
 * GeoGebra Classic (type "classic"): the full app with algebra, graphics, spreadsheet and CAS views; use it to pick the views of a blank app (`perspective`), for graphs with an algebra view, or for a material whose app you do not know. Load a construction with `src` or leave it out for a blank app.
 */
@customElement("webwriter-geogebra-classic")
export class WebwriterGeogebraClassic extends GeogebraApp {
  constructor() {
    super()
    this.type = "classic" as const
  }
}