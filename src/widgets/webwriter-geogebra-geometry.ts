import {customElement} from "lit/decorators.js"
import { GeogebraApp } from "../components/geogebra-app"

/**
 * GeoGebra Geometry (type "geometry"): ruler-and-compass constructions with points, lines, circles, polygons and angles; use it for tasks such as constructing a perpendicular bisector. Load a construction with `src` or leave it out for a blank sheet.
 */
@customElement("webwriter-geogebra-geometry")
export class WebwriterGeogebraGeometry extends GeogebraApp {
  constructor() {
    super()
    this.type = "geometry" as const
  }
}