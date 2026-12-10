"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");

require("../src/shared/constants.js");
require("../src/content/settings-panel.js");
require("../src/content/gesture-controller.js");

class FakeElement {
  constructor() {
    this.dataset = {};
    this.attributes = {};
    this.children = [];
    this.nodes = new Map();
    this.listeners = new Map();
    this.classList = new Set();
    this.classList.remove = this.classList.delete.bind(this.classList);
    this.classList.toggle = (name, enabled) => enabled
      ? this.classList.add(name) : this.classList.delete(name);
  }
  setAttribute(name, value) { this.attributes[name] = value; }
  appendChild(child) { this.children.push(child); }
  querySelector(selector) {
    if (!this.nodes.has(selector)) this.nodes.set(selector, new FakeElement());
    return this.nodes.get(selector);
  }
  querySelectorAll() { return this.children; }
  addEventListener(event, callback) { this.listeners.set(event, callback); }
  dispatch(event) { this.listeners.get(event)?.({ target: this }); }
}

test("the video panel previews duration and saves once when a slider drag ends", () => {
  global.document = { createElement: () => new FakeElement(), documentElement: new FakeElement() };
  const saved = [];
  const applied = [];
  SwipeSeek.saveSettings = (settings) => saved.push(settings);
  const panel = new SwipeSeek.SettingsPanel((settings) => applied.push(settings));
  panel.updateSettings({ sensitivity: 0.09, pauseWhileScrubbing: false, activationThreshold: 24 });
  panel.open({ duration: 500 });
  assert.equal(panel.valueEl.textContent, "9%");
  assert.equal(panel.hintEl.textContent, "此视频横滑一屏，约跳 45 秒");
  panel.rangeEl.value = "14";
  panel.rangeEl.dispatch("input");
  panel.rangeEl.value = "16";
  panel.rangeEl.dispatch("input");
  assert.equal(panel.hintEl.textContent, "此视频横滑一屏，约跳 1 分 20 秒");
  assert.equal(saved.length, 0);
  assert.equal(applied.length, 0);
  panel.rangeEl.dispatch("change");
  panel.rangeEl.dispatch("change");
  assert.equal(saved.length, 1);
  assert.equal(applied[0].sensitivity, 0.16);
  panel.fasterEl.dispatch("click");
  assert.equal(saved.at(-1).sensitivity, 0.17);
  panel.slowerEl.dispatch("click");
  assert.equal(saved.at(-1).sensitivity, 0.16);
  panel.presetsEl.children[0].dispatch("click");
  assert.equal(saved.at(-1).sensitivity, 0.06);
  assert.equal(panel.presetsEl.children[0].attributes["aria-pressed"], "true");
  panel.root.querySelector('[data-action="reset"]').dispatch("click");
  assert.equal(saved.at(-1).sensitivity, 0.12);
  assert.equal(saved.at(-1).pauseWhileScrubbing, false);
  assert.equal(saved.at(-1).activationThreshold, 24);
  panel.applyPercent(100);
  assert.equal(panel.fasterEl.disabled, true);
  panel.applyPercent(0);
  assert.equal(panel.slowerEl.disabled, true);
  panel.root.querySelector('[data-action="close"]').dispatch("click");
  assert.equal(panel.root.classList.has("is-visible"), false);
});

test("three taps pass the same video to the settings panel", () => {
  const video = { duration: 53 };
  let selected = null;
  const controller = new SwipeSeek.GestureController(video, {}, {}, {
    onTripleTap: (target) => { selected = target; }
  });
  for (let i = 0; i < 3; i += 1) {
    controller.touchStartedAt = performance.now();
    controller.registerPossibleTap({ clientX: 0, clientY: 0 });
  }
  assert.equal(selected, video);
});
