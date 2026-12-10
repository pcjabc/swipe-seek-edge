(function initSwipeSeekSettingsPanel(global) {
  "use strict";

  const SwipeSeek = global.SwipeSeek;
  const MIN_PERCENT = 4;
  const MAX_PERCENT = 40;

  function clampPercent(percent) {
    return Math.min(MAX_PERCENT, Math.max(MIN_PERCENT, Math.round(percent)));
  }

  function describeSeek(duration, percent) {
    if (!Number.isFinite(duration) || duration <= 0) {
      return "横滑一屏，约跳过视频总时长的 " + percent + "%";
    }
    const seconds = Math.round(duration * percent / 100);
    const time = seconds < 1 ? "不到 1 秒" : seconds < 60 ? seconds + " 秒" :
      Math.floor(seconds / 60) + " 分 " + seconds % 60 + " 秒";
    return "此视频横滑一屏，约跳 " + time;
  }

  class SettingsPanel {
    constructor(onChange) {
      this.onChange = onChange;
      this.settings = { ...SwipeSeek.DEFAULT_SETTINGS };
      this.root = null;
      this.hintShown = false;
      this.video = null;
    }

    updateSettings(settings) {
      this.settings = SwipeSeek.mergeSettings(settings);
      this.renderValues();
    }

    ensureMounted() {
      if (this.root) {
        return;
      }

      const root = document.createElement("div");
      root.id = "swipe-seek-settings-panel";
      root.setAttribute("data-swipe-seek-ui", "settings");
      root.innerHTML = [
        '<section class="swipe-seek-settings__card" role="dialog" aria-label="视频灵敏度">',
        '  <div class="swipe-seek-settings__row">',
        '    <label class="swipe-seek-settings__title" for="swipe-seek-speed">滑动灵敏度</label>',
        '    <output class="swipe-seek-settings__value" for="swipe-seek-speed"></output>',
        "  </div>",
        '  <p class="swipe-seek-settings__hint"></p>',
        '  <div class="swipe-seek-settings__presets" role="group" aria-label="速度预设"></div>',
        '  <div class="swipe-seek-settings__adjust">',
        '    <button type="button" class="swipe-seek-settings__btn" data-action="slower" aria-label="调慢 1 个百分点">−</button>',
        '    <input class="swipe-seek-settings__range" id="swipe-seek-speed" type="range" step="1" />',
        '    <button type="button" class="swipe-seek-settings__btn" data-action="faster" aria-label="调快 1 个百分点">+</button>',
        '  </div>',
        '  <div class="swipe-seek-settings__actions">',
        '    <button type="button" class="swipe-seek-settings__btn" data-action="reset">恢复默认</button>',
        '    <button type="button" class="swipe-seek-settings__btn" data-action="close">完成</button>',
        "  </div>",
        "</section>"
      ].join("");

      const style = document.createElement("style");
      style.textContent = [
        "#swipe-seek-settings-panel {",
        "  position: fixed; inset: 0; z-index: 2147483647;",
        "  display: none; align-items: flex-end; justify-content: center;",
        "  background: rgba(0,0,0,0.45); padding: 12px;",
        "  padding-bottom: max(12px, env(safe-area-inset-bottom)); box-sizing: border-box;",
        "  font-family: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;",
        "}",
        "#swipe-seek-settings-panel.is-visible { display: flex; }",
        ".swipe-seek-settings__card {",
        "  width: min(420px, 100%); max-height: 100%; box-sizing: border-box;",
        "  overflow: auto; overscroll-behavior: contain;",
        "  background: #1c1c1e; color: #fff; border-radius: 16px;",
        "  padding: 16px 16px 18px; box-shadow: 0 12px 40px rgba(0,0,0,0.4);",
        "}",
        ".swipe-seek-settings__title { font-size: 17px; font-weight: 700; }",
        ".swipe-seek-settings__hint { margin: 4px 0 0; font-size: 13px; color: #d7d7dc; }",
        ".swipe-seek-settings__value { font-weight: 700; font-variant-numeric: tabular-nums; }",
        ".swipe-seek-settings__adjust { display: grid; grid-template-columns: 44px minmax(0, 1fr) 44px; gap: 10px; align-items: center; }",
        ".swipe-seek-settings__presets {",
        "  display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; margin: 14px 0 12px;",
        "}",
        ".swipe-seek-settings__preset {",
        "  border: 1px solid rgba(255,255,255,0.2); background: transparent; color: #fff;",
        "  border-radius: 10px; min-height: 44px; padding: 6px 2px; font-size: 14px;",
        "}",
        ".swipe-seek-settings__preset.is-active {",
        "  background: #0078d4; border-color: #0078d4;",
        "}",
        ".swipe-seek-settings__row {",
        "  display: flex; justify-content: space-between; font-size: 14px; margin-bottom: 6px;",
        "}",
        ".swipe-seek-settings__range { width: 100%; min-height: 44px; margin: 0; accent-color: #4ca9ff; }",
        ".swipe-seek-settings__actions { margin-top: 12px; display: flex; justify-content: space-between; gap: 8px; }",
        ".swipe-seek-settings__btn[data-action=close] { background: #0078d4; }",
        ".swipe-seek-settings__btn:disabled { opacity: .45; }",
        ".swipe-seek-settings__btn {",
        "  border: 0; background: #3a3a3c; color: #fff; border-radius: 10px;",
        "  min-width: 44px; min-height: 44px; padding: 8px; font-size: 14px;",
        "}",
        "#swipe-seek-settings-toast {",
        "  position: fixed; left: 50%; bottom: 24%; transform: translateX(-50%);",
        "  z-index: 2147483645; pointer-events: none;",
        "  background: rgba(0,0,0,0.75); color: #fff; border-radius: 999px;",
        "  padding: 8px 14px; font-size: 13px; opacity: 0; transition: opacity 160ms ease;",
        "  font-family: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;",
        "}",
        "#swipe-seek-settings-toast.is-visible { opacity: 1; }"
      ].join("\n");

      document.documentElement.appendChild(style);
      (document.body || document.documentElement).appendChild(root);

      this.root = root;
      this.presetsEl = root.querySelector(".swipe-seek-settings__presets");
      this.rangeEl = root.querySelector(".swipe-seek-settings__range");
      this.valueEl = root.querySelector(".swipe-seek-settings__value");
      this.hintEl = root.querySelector(".swipe-seek-settings__hint");
      this.slowerEl = root.querySelector('[data-action="slower"]');
      this.fasterEl = root.querySelector('[data-action="faster"]');
      this.rangeEl.min = String(MIN_PERCENT);
      this.rangeEl.max = String(MAX_PERCENT);

      SwipeSeek.SENSITIVITY_PRESETS.forEach((preset) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "swipe-seek-settings__preset";
        btn.dataset.preset = preset.id;
        btn.dataset.value = String(preset.value);
        btn.textContent = preset.label + " " + Math.round(preset.value * 100) + "%";
        btn.addEventListener("click", () => {
          this.applyPercent(preset.value * 100);
        });
        this.presetsEl.appendChild(btn);
      });

      // During a drag update the preview, but write storage only after release.
      this.rangeEl.addEventListener("input", () => this.renderValues(Number(this.rangeEl.value)));
      this.rangeEl.addEventListener("change", () => this.applyPercent(Number(this.rangeEl.value)));
      this.slowerEl.addEventListener("click", () => this.applyPercent(Number(this.rangeEl.value) - 1));
      this.fasterEl.addEventListener("click", () => this.applyPercent(Number(this.rangeEl.value) + 1));
      root.querySelector('[data-action="reset"]').addEventListener("click", () => {
        this.applyPercent(SwipeSeek.DEFAULT_SETTINGS.sensitivity * 100);
      });

      root.querySelector('[data-action="close"]').addEventListener("click", () => {
        this.hide();
      });

      root.addEventListener("click", (event) => {
        if (event.target === root) {
          this.hide();
        }
      });

      this.renderValues();
    }

    open(video) {
      this.video = video || null;
      this.ensureMounted();
      this.renderValues();
      this.root.classList.add("is-visible");
    }

    hide() {
      if (this.root) {
        this.root.classList.remove("is-visible");
      }
      this.video = null;
    }

    applyPercent(rawPercent) {
      if (!Number.isFinite(rawPercent)) {
        return;
      }
      const sensitivity = clampPercent(rawPercent) / 100;
      if (sensitivity === this.settings.sensitivity) {
        this.renderValues();
        return;
      }
      const next = SwipeSeek.mergeSettings({ ...this.settings, sensitivity });
      this.settings = next;
      this.renderValues();
      SwipeSeek.saveSettings(next);
      if (typeof this.onChange === "function") {
        this.onChange(next);
      }
    }

    renderValues(rawPercent = this.settings.sensitivity * 100) {
      if (!this.root) {
        return;
      }
      const percent = clampPercent(rawPercent);
      const value = String(percent);
      if (this.rangeEl.value !== value) {
        this.rangeEl.value = value;
      }
      this.valueEl.textContent = value + "%";
      this.hintEl.textContent = describeSeek(this.video ? this.video.duration : NaN, percent);
      this.slowerEl.disabled = percent === MIN_PERCENT;
      this.fasterEl.disabled = percent === MAX_PERCENT;

      const buttons = this.presetsEl.querySelectorAll(".swipe-seek-settings__preset");
      buttons.forEach((btn) => {
        const active = Math.round(Number(btn.dataset.value) * 100) === percent;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-pressed", String(active));
      });
    }

    showToast(message) {
      let toast = document.getElementById("swipe-seek-settings-toast");
      if (!toast) {
        toast = document.createElement("div");
        toast.id = "swipe-seek-settings-toast";
        (document.body || document.documentElement).appendChild(toast);
      }
      toast.textContent = message;
      toast.classList.add("is-visible");
      window.clearTimeout(this._toastTimer);
      this._toastTimer = window.setTimeout(() => {
        toast.classList.remove("is-visible");
      }, 2200);
    }

    maybeShowHint() {
      if (this.hintShown) {
        return;
      }
      this.hintShown = true;
      this.showToast("太快了？连点视频三次调灵敏度");
    }
  }


  SwipeSeek.SettingsPanel = SettingsPanel;
})(typeof globalThis !== "undefined" ? globalThis : window);
