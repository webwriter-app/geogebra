/// <reference types="mocha" />
import "mocha/mocha.js";
import { assert } from "chai";
import { getMochaConfig } from "@webwriter/build/test";
import "../src/widgets/webwriter-geogebra";
import "../src/widgets/webwriter-geogebra-geometry";
import { until, mount, mountIn, unmountAll } from "./helpers";

mocha.setup(getMochaConfig());

describe("language and declarations", function () {
  afterEach(unmountAll);

  it("lang on an ancestor selects the catalog and the drawer text", async function () {
    const widget = await mountIn(`<div lang="de"><webwriter-geogebra></webwriter-geogebra></div>`, "webwriter-geogebra");
    await widget.updateComplete;
    let changed = 0;
    widget.addEventListener("optionschange", () => changed++, true);
    assert.isTrue(await until(() => widget.localize.getLocale() === "de"), `locale ${widget.localize.getLocale()}`);
    assert.isTrue(await until(() => widget.options.enableRightClick.label._ !== "Enable right click"), "label stays English");
    const german = widget.options.enableRightClick.label._;
    widget.parentElement.setAttribute("lang", "fr");
    assert.isTrue(await until(() => widget.localize.getLocale() === "fr"), "locale fr");
    assert.isTrue(await until(() => widget.options.enableRightClick.label._ !== german), "label did not change with the language");
    assert.isAbove(changed, 0, "optionschange was not sent");
    assert.isFalse(widget.hasAttribute("lang"), "an inherited language must not be written to the widget");
  });

  it("the applet language follows the tag and a bad tag falls back", async function () {
    const widget = await mountIn(`<div lang="de-AT"><webwriter-geogebra-geometry></webwriter-geogebra-geometry></div>`, "webwriter-geogebra-geometry");
    await widget.updateComplete;
    assert.equal(widget.ggbProperties.language, "de");
    assert.equal(widget.ggbProperties.country, "AT");
    widget.parentElement.setAttribute("lang", "not a tag");
    await widget.updateComplete;
    assert.equal(widget.ggbProperties.language, "en");
    assert.equal(widget.localize.getLocale(), "en");
  });

  it("persists both checkbox states through the applet's explicit boolean attributes", async function () {
    const widget = await mount(`<webwriter-geogebra></webwriter-geogebra>`);
    const names = Object.keys(widget.options).filter(name => widget.options[name].type === "checkbox");
    assert.includeMembers(names, ["enableRightClick", "showMenuBar"]);
    for (const name of names) assert.strictEqual(widget.options[name].attribute, false, name);
    for (const value of [false, true]) {
      for (const name of names) widget[name] = value;
      await widget.updateComplete;
      const reopened = await mount(widget.outerHTML);
      for (const name of names) {
        assert.strictEqual(reopened[name], value, name);
        assert.strictEqual(widget.getAttribute(name.toLowerCase()), String(value), name);
      }
    }
  });

  it("still declares the options and actions", async function () {
    const el = await mount(`<webwriter-geogebra></webwriter-geogebra>`);
    assert.equal(el.options.type.type, "select");
    assert.equal(el.options.enableRightClick.type, "checkbox");
    assert.isOk(el.options.showToolBar);
    assert.equal(el.options.importConstruction.accept, ".ggb");
  });
});

mocha.run();
