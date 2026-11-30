import {customElement} from "lit/decorators.js"
import { GeogebraApp } from "../components/geogebra-app"

/**
 * GeoGebra 3D Graphing Calculator (type "3d"): plot surfaces, planes, solids and points in space and rotate the view; use it for spatial geometry and functions of two variables. Load a construction with `src` or leave it out for an empty 3D view.
 */
@customElement("webwriter-geogebra-3d")
export class WebwriterGeogebra3d extends GeogebraApp {
  constructor() {
    super()
    this.type = "3d" as const
  }
}