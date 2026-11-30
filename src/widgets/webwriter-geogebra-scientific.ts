import {customElement} from "lit/decorators.js"
import { GeogebraApp } from "../components/geogebra-app"

/**
 * GeoGebra Scientific Calculator (type "scientific"): a calculator for fractions, powers, roots, trigonometry and logarithms; use it when learners need a calculator but no graphs or constructions. It is normally used without `src`.
 */
@customElement("webwriter-geogebra-scientific")
export class WebwriterGeogebraScientific extends GeogebraApp {
  constructor() {
    super()
    this.type = "scientific" as const
  }
}