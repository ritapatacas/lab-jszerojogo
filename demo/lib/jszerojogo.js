/*
 * jszerojogo Core
 * A tiny 2D game library for TUMO JavaScript labs.
 *
 * The library hides the browser-specific details (DOM, Canvas API, event
 * listeners, requestAnimationFrame, collision maths). It does NOT implement
 * game logic: students write their own variables, functions, conditions,
 * loops and arrays.
 *
 * Load with a normal <script> tag. Exposes four globals: Game, Draw,
 * Keyboard, and a few loose functions (random, randomNum, loop, luck, showMessage, hideMessage). Browser only, no dependencies, no build step.
 *
 * File layout (in order):
 *   1. Utils            5. CollisionManager
 *   2. Renderer         6. Timers
 *   3. ObjectManager    7. GameUI
 *   4. InputManager     8. GameEngine
 *                       9. Public API
 */
(function () {
  "use strict";

  // Not in a browser (e.g. imported by Node): nothing to set up.
  if (typeof window === "undefined") return;

  /* ======================================================================
   * 1. Utils
   * ====================================================================== */

  const PREFIX = "jszerojogo: ";
  const warnedMessages = new Set();

  // Print a friendly warning only once per distinct message.
  function warnOnce(message) {
    if (warnedMessages.has(message)) return;
    warnedMessages.add(message);
    console.warn(PREFIX + message);
  }

  function fail(message) {
    throw new Error(PREFIX + message);
  }

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function isNumber(value) {
    return typeof value === "number" && Number.isFinite(value);
  }

  // Warn (once) when a numeric argument is not a number.
  function checkNumber(value, argName, fnName) {
    if (!isNumber(value)) {
      warnOnce(fnName + "(): \"" + argName + "\" devia ser um número, mas recebi " + JSON.stringify(value) + ".");
      return false;
    }
    return true;
  }

  function checkFunction(value, fnName) {
    if (typeof value !== "function") {
      fail(fnName + "() precisa de uma função como último argumento.");
    }
  }

  /**
   * Runs func a number of times. func receives the turn: 0, 1, 2...
   * @param {number} times @param {Function} func
   */
  function loop(times, func) {
    checkNumber(times, "times", "loop");
    checkFunction(func, "loop");
    for (let i = 0; i < times; i++) func(i);
  }

  /** true or false at random (like flipping a coin). @returns {boolean} */
  function luck() {
    return Math.random() < 0.5;
  }

  function random(min, max) {
    if (min > max) { const t = min; min = max; max = t; }
    return min + Math.random() * (max - min);
  }

  function randomNum(min, max) {
    if (min > max) { const t = min; min = max; max = t; }
    const low = Math.ceil(min);
    const high = Math.floor(max);
    if (low > high) return low; // e.g. randomNum(1.2, 1.8)
    return low + Math.floor(Math.random() * (high - low + 1));
  }

  /* ======================================================================
   * Shared engine state (filled by createGame)
   * ====================================================================== */

  const STEP = 1 / 60;          // fixed update step, in seconds
  const MAX_UPDATES_PER_FRAME = 5;
  const MAX_FRAME_TIME = 0.25;  // seconds

  // The course palette: color: "blue" uses this blue, not the browser's.
  const PALETTE = {
    blue: "#3b82f6",
    red: "#ef4444",
    yellow: "#ffd60a",
    white: "#ffffff",
    dark: "#000000",
  };
  function paletteColor(c) {
    return typeof c === "string" && PALETTE[c.toLowerCase()] ? PALETTE[c.toLowerCase()] : c;
  }

  let game = null;              // { canvas, ctx, width, height, background }

  function requireGame(fnName) {
    if (!game) fail("chama createGame() antes de " + fnName + "().");
  }

  // Run a student callback safely. On error: log once and stop the game,
  // so the console is not flooded with 60 errors per second.
  function safeCall(label, fn, args) {
    try {
      fn.apply(null, args || []);
      return true;
    } catch (err) {
      console.error(PREFIX + "erro dentro de " + label + ":", err);
      Engine.stop();
      return false;
    }
  }

  /* ======================================================================
   * 2. Renderer
   * ====================================================================== */

  const Renderer = {
    images: new Map(),      // url -> HTMLImageElement

    getImage(source) {
      if (typeof source !== "string") return source;
      let img = this.images.get(source);
      if (!img) {
        img = new Image();
        img.addEventListener("error", function () {
          warnOnce("não consegui carregar a imagem \"" + source + "\". Confirma o caminho.");
        });
        img.src = source;
        this.images.set(source, img);
      }
      return img;
    },

    drawObject(ctx, obj) {
      if (obj.flipX || obj.flipY) {
        // Mirror around the object's own centre: left <-> right and/or top <-> bottom.
        ctx.save();
        ctx.translate(obj.flipX ? obj.x * 2 + obj.width : 0, obj.flipY ? obj.y * 2 + obj.height : 0);
        ctx.scale(obj.flipX ? -1 : 1, obj.flipY ? -1 : 1);
        this.drawShape(ctx, obj);
        ctx.restore();
      } else {
        this.drawShape(ctx, obj);
      }
    },

    drawShape(ctx, obj) {
      if (obj.shape === "text") {
        ctx.save();
        ctx.fillStyle = paletteColor(obj.color);
        ctx.font = (obj.bold ? "bold " : "") + obj.size + "px " + obj.font;
        ctx.textAlign = obj.align;
        ctx.textBaseline = "top";
        ctx.fillText(obj.text, obj.x, obj.y);
        ctx.restore();
        return;
      }
      if (obj.image) {
        const img = this.getImage(obj.image);
        if (img.complete && img.naturalWidth > 0) {
          // Only width or only height given: the other side follows the picture's proportion.
          if (obj.keepRatio === "height") {
            obj.height = obj.width * img.naturalHeight / img.naturalWidth;
          } else if (obj.keepRatio === "width") {
            obj.width = obj.height * img.naturalWidth / img.naturalHeight;
          }
          obj.keepRatio = null;
          ctx.drawImage(img, obj.x, obj.y, obj.width, obj.height);
          return;
        }
        // Still loading: draw nothing. Failed to load: fall back to the colour shape.
        if (!img.complete) return;
      }
      ctx.fillStyle = paletteColor(obj.color);
      if (obj.shape === "circle") {
        ctx.beginPath();
        ctx.ellipse(
          obj.x + obj.width / 2, obj.y + obj.height / 2,
          Math.abs(obj.width / 2), Math.abs(obj.height / 2),
          0, 0, Math.PI * 2
        );
        ctx.fill();
      } else if (obj.shape === "triangle") {
        ctx.beginPath();
        ctx.moveTo(obj.x + obj.width / 2, obj.y);
        ctx.lineTo(obj.x + obj.width, obj.y + obj.height);
        ctx.lineTo(obj.x, obj.y + obj.height);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.fillRect(obj.x, obj.y, obj.width, obj.height);
      }
    },

    // The background chosen with Game.createBackground(), stretched to the game size.
    drawBackdrop(ctx) {
      const b = game.backdrop;
      if (!b) return;
      if (b.type === "stars") {
        ctx.fillStyle = "#0b0b1e";
        ctx.fillRect(0, 0, game.width, game.height);
        ctx.fillStyle = "rgba(255, 255, 255, 0.6)";
        for (const star of b.stars) {
          ctx.beginPath();
          ctx.arc(star.x * game.width, star.y * game.height, star.r, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (b.type === "sky") {
        const sky = ctx.createLinearGradient(0, 0, 0, game.height);
        sky.addColorStop(0, "#3b82f6");
        sky.addColorStop(1, "#bfe3ff");
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, game.width, game.height);
      } else if (b.type === "image") {
        const img = this.getImage(b.image);
        if (img.complete && img.naturalWidth > 0) {
          // A background picture is usually a photo or a drawing, not pixel art: keep it smooth.
          ctx.imageSmoothingEnabled = true;
          ctx.drawImage(img, 0, 0, game.width, game.height);
          ctx.imageSmoothingEnabled = false;
        }
      }
    },

    // Draw one frame, layer by layer (bottom to top).
    render() {
      if (!game) return;
      const ctx = game.ctx;
      // Pictures drawn bigger than they are (16 x 16 sprites at 32 x 32) keep sharp, square pixels.
      ctx.imageSmoothingEnabled = false;
      // Layer 1: background (colour, then the one from createBackground, if any)
      ctx.fillStyle = paletteColor(game.background);
      ctx.fillRect(0, 0, game.width, game.height);
      this.drawBackdrop(ctx);
      // Layer 2: visible objects, in creation order (blinking ones skip every other 0.1 s)
      for (const obj of ObjectManager.objects) {
        if (!obj.visible) continue;
        if (obj.blinkTime > 0 && Math.floor(obj.blinkTime * 10) % 2 === 0) continue;
        this.drawObject(ctx, obj);
      }
      // Layers 3 and 4: HUD and message
      GameUI.drawHud(ctx);
      GameUI.drawMessage(ctx);
    },
  };

  /* ======================================================================
   * 3. ObjectManager (everything created with Draw.xxx)
   * ====================================================================== */

  const SHAPES = ["rect", "circle", "triangle", "text"];

  class DrawObject {
    constructor(options) {
      const o = options || {};
      this.shape = SHAPES.indexOf(o.shape) !== -1 ? o.shape : "rect";
      this.width = isNumber(o.width) ? o.width : 32;
      this.height = isNumber(o.height) ? o.height : 32;
      if (this.shape === "text") {
        this.text = o.text === undefined ? "" : String(o.text);
        this.size = isNumber(o.size) ? o.size : 20;
        this.font = o.font || "Courier New, monospace";
        this.bold = Boolean(o.bold);
        this.align = o.align === "center" || o.align === "right" ? o.align : "left";
        this.width = 0;
        this.height = this.size;
      }
      // Without x / y the object starts in the middle of the game area.
      this.x = isNumber(o.x) ? o.x : (game.width - this.width) / 2;
      this.y = isNumber(o.y) ? o.y : (game.height - this.height) / 2;
      this.color = o.color || "white";
      this.visible = o.visible === undefined ? true : Boolean(o.visible);
      this.speedX = isNumber(o.speedX) ? o.speedX : 0;
      this.speedY = isNumber(o.speedY) ? o.speedY : 0;
      this.flipX = Boolean(o.flipX);
      this.flipY = Boolean(o.flipY);
      this.bounce = Boolean(o.bounce);           // bounces on the edges of the game area
      this.blinkTime = 0;                        // seconds of blinking left (see blink())
      this.showTime = 0;                         // seconds left before hiding (see show(ms))
      this.name = o.name ? String(o.name) : "";
      this.removed = false;
      this.image = null;
      this.keepRatio = null;
      this.frames = [];                          // the pictures of an animation (Draw.image with a list)
      this.frameIndex = 0;
      this.frameDelay = 0;                       // seconds between pictures; 0 = not animating
      this.frameTime = 0;                        // seconds since the last picture change
      if (Array.isArray(o.image)) {
        this.frames = o.image.filter(isPictureSource);
        if (this.frames.length === 0) {
          warnOnce("Draw.image() com uma lista precisa de URLs (texto) de imagens.");
        } else {
          // Load every picture now, so the first round of the animation doesn't flicker.
          for (const f of this.frames) Renderer.getImage(f);
          this.setImage(this.frames[0]);
        }
      } else if (o.image !== undefined) {
        this.setImage(o.image);
      }
      if (this.image !== null) {
        // Only one side given: the other one follows the picture's proportion.
        if (isNumber(o.width) && !isNumber(o.height)) this.keepRatio = "height";
        if (isNumber(o.height) && !isNumber(o.width)) this.keepRatio = "width";
      }
    }

    /** @param {number} xSpeed @param {number} ySpeed @returns {DrawObject} */
    move(xSpeed, ySpeed) {
      checkNumber(xSpeed, "xSpeed", "move"); checkNumber(ySpeed, "ySpeed", "move");
      this.x += xSpeed;
      this.y += ySpeed;
      return this;
    }

    /** @param {number} x @param {number} y @returns {DrawObject} */
    setPosition(x, y) {
      checkNumber(x, "x", "setPosition"); checkNumber(y, "y", "setPosition");
      this.x = x;
      this.y = y;
      return this;
    }

    /** @param {string} color @returns {DrawObject} */
    setColor(color) {
      this.color = color;
      return this;
    }

    /**
     * Changes the picture every ms milliseconds, cycling through the list given to Draw.image().
     * Calling it again while it runs keeps the timing (so it is fine to call it every update).
     * @param {number} ms @returns {DrawObject}
     */
    animate(ms) {
      if (!checkNumber(ms, "ms", "animate")) return this;
      if (this.frames.length < 2) {
        warnOnce("animate() precisa de um Draw.image() com uma lista de pelo menos 2 imagens.");
        return this;
      }
      if (ms <= 0) {
        warnOnce("animate(): \"ms\" tem de ser maior que 0.");
        return this;
      }
      if (this.frameDelay === 0) this.frameTime = 0;  // a new start begins with a full interval
      this.frameDelay = ms / 1000;
      return this;
    }

    /** Stops the animation and keeps the picture that is showing. @returns {DrawObject} */
    stopAnimation() {
      this.frameDelay = 0;
      this.frameTime = 0;
      return this;
    }

    // Called once per update while the animation runs.
    advanceFrame() {
      this.frameTime += STEP;
      if (this.frameTime < this.frameDelay - 1e-9) return;
      this.frameTime = 0;
      this.frameIndex = (this.frameIndex + 1) % this.frames.length;
      this.setImage(this.frames[this.frameIndex]);
    }

    /** @param {string|HTMLImageElement|null} image URL or image element (null goes back to the colour) @returns {DrawObject} */
    setImage(image) {
      if (image === null) {
        this.image = null;
      } else if (isPictureSource(image)) {
        this.image = image;
        Renderer.getImage(image); // start loading as early as possible
      } else {
        warnOnce("setImage() precisa de um URL (texto) ou de uma imagem.");
      }
      return this;
    }

    /**
     * Shows the object. With ms, it hides itself again after ms milliseconds of game time.
     * Calling it again starts the count from zero; show() or hide() without a time cancel it.
     * @param {number} [ms] @returns {DrawObject}
     */
    show(ms) {
      this.visible = true;
      this.showTime = 0;
      if (ms !== undefined && checkNumber(ms, "ms", "show")) this.showTime = Math.max(0, ms) / 1000;
      return this;
    }

    /** @returns {DrawObject} */
    hide() { this.visible = false; this.showTime = 0; return this; }

    /**
     * What this object is touching. With a name: the first object with that name it touches, or null.
     * With another object: true or false (same as Game.checkCollision).
     * @param {string|DrawObject} what @returns {DrawObject|boolean|null}
     */
    touching(what) {
      if (typeof what === "string") return checkCollision(this, getObjects(what));
      return checkCollision(this, what);
    }

    /**
     * true or false: is it touching that object, or anything with that name?
     * player.isTouching(enemy) / player.isTouching("coin")
     * @param {string|DrawObject} what @returns {boolean}
     */
    isTouching(what) {
      return Boolean(this.touching(what));
    }

    /**
     * The object with that name it is touching, or null: let coin = player.getTouching("coin");
     * @param {string} name @returns {DrawObject|null}
     */
    getTouching(name) {
      if (typeof name !== "string") {
        warnOnce('getTouching() recebe um nome, por exemplo player.getTouching("coin").');
        return null;
      }
      return this.touching(name);
    }

    /** Blinks for ms milliseconds (it still touches things). @param {number} ms @returns {DrawObject} */
    blink(ms) {
      checkNumber(ms, "ms", "blink");
      this.blinkTime = Math.max(0, ms) / 1000;
      return this;
    }

    /** @returns {boolean} true while the object is blinking */
    isBlinking() { return this.blinkTime > 0; }

    /** Jumps to a random place in the game area (same as Game.randomPosition(obj)). @returns {DrawObject} */
    getNewPosition() { randomPosition(this); return this; }

    /** @returns {DrawObject} */
    remove() { removeObject(this); return this; }

    toString() {
      return "Draw(" + (this.name || "sem nome") + " em " + this.x + ", " + this.y + ")";
    }
  }

  const ObjectManager = {
    objects: [],

    add(obj) { this.objects.push(obj); },

    remove(obj) {
      const index = this.objects.indexOf(obj);
      if (index !== -1) this.objects.splice(index, 1);
      obj.removed = true;
    },

    removeAll() {
      for (const o of this.objects) o.removed = true;
      this.objects = [];
    },

    applySpeeds() {
      for (const o of this.objects.slice()) {
        o.x += o.speedX;
        o.y += o.speedY;
        if (o.bounce) {
          if (o.x < 0) { o.x = 0; o.speedX = Math.abs(o.speedX); }
          else if (o.x > game.width - o.width) { o.x = game.width - o.width; o.speedX = -Math.abs(o.speedX); }
          if (o.y < 0) { o.y = 0; o.speedY = Math.abs(o.speedY); }
          else if (o.y > game.height - o.height) { o.y = game.height - o.height; o.speedY = -Math.abs(o.speedY); }
        }
        if (o.blinkTime > 0) o.blinkTime = Math.max(0, o.blinkTime - STEP);
        if (o.showTime > 0) {
          o.showTime -= STEP;
          if (o.showTime <= 1e-9) o.hide();
        }
        if (o.frameDelay > 0) o.advanceFrame();
      }
    },

  };

  // Shared by every Draw.xxx() function: builds the object and registers it.
  function makeObject(fnName, options, shape, extra) {
    requireGame(fnName);
    syncSize();
    if (options !== undefined && (options === null || typeof options !== "object")) {
      warnOnce(fnName + "() recebe um objeto, por exemplo " + fnName + "({ x: 10, y: 20 }).");
      options = {};
    }
    const obj = new DrawObject(Object.assign({}, options, extra, { shape: shape }));
    ObjectManager.add(obj);
    // position: "random" or "center", instead of x and y.
    const position = options && options.position;
    if (position !== undefined) {
      if (isNumber(options.x) || isNumber(options.y)) {
        warnOnce(fnName + '(): usa x e y, ou position, mas não os dois. Ficou o position.');
      }
      if (position === "random") {
        randomPosition(obj);
      } else if (position === "center") {
        obj.x = (game.width - obj.width) / 2;
        obj.y = (game.height - obj.height) / 2;
      } else {
        warnOnce(fnName + '(): position tem de ser "random" ou "center" (com aspas).');
      }
    }
    return obj;
  }

  /** @param {object} [options] x, y, size, color, ... @returns {DrawObject} */
  function drawSquare(options) {
    const o = options || {};
    const size = isNumber(o.size) ? o.size : (isNumber(o.width) ? o.width : undefined);
    return makeObject("Draw.square", options, "rect", { width: size, height: size });
  }

  /** @param {object} [options] x, y, width, height, color, ... @returns {DrawObject} */
  function drawRectangle(options) {
    return makeObject("Draw.rectangle", options, "rect", {});
  }

  /** x, y is the top-left corner of the box around the circle. @param {object} [options] x, y, radius, color, ... @returns {DrawObject} */
  function drawCircle(options) {
    const o = options || {};
    const d = isNumber(o.radius) ? o.radius * 2 : undefined;
    return makeObject("Draw.circle", options, "circle", { width: d, height: d });
  }

  /** Points up. @param {object} [options] x, y, width, height, color, ... @returns {DrawObject} */
  function drawTriangle(options) {
    return makeObject("Draw.triangle", options, "triangle", {});
  }

  // A picture: a file name / web address, or an image element.
  function isPictureSource(value) {
    return typeof value === "string" || value instanceof HTMLImageElement;
  }

  /** 32 x 32 by default. A list of pictures makes an animation (see animate()). @param {string|HTMLImageElement|string[]} image @param {object} [options] x, y, width, height, ... @returns {DrawObject} */
  function drawImage(image, options) {
    if (!isPictureSource(image) && !Array.isArray(image)) {
      warnOnce("Draw.image() precisa de um URL (texto) ou de uma imagem como primeiro argumento.");
    }
    return makeObject("Draw.image", options, "rect", { image: image });
  }

  /** @param {string|number} text @param {object} [options] x, y, size, color, font, bold, align, ... @returns {DrawObject} */
  function drawText(text, options) {
    return makeObject("Draw.text", options, "text", { text: text });
  }

  /** @param {DrawObject} obj */
  function removeObject(obj) {
    if (!(obj instanceof DrawObject)) {
      warnOnce("removeObject() precisa de um objeto criado com Draw.xxx().");
      return;
    }
    ObjectManager.remove(obj);
  }

  /**
   * Move an object to a random place, always fully inside the game area.
   * @param {DrawObject} obj
   */
  function randomPosition(obj) {
    requireGame("randomPosition");
    if (!(obj instanceof DrawObject)) {
      warnOnce("randomPosition() precisa de um objeto criado com Draw.xxx().");
      return;
    }
    syncSize();
    obj.x = randomNum(0, Math.max(0, game.width - obj.width));
    obj.y = randomNum(0, Math.max(0, game.height - obj.height));
  }

  /**
   * The objects in the game. With a name, only the objects with that name.
   * @param {string} [name] @returns {DrawObject[]} a copy, so it is safe to remove() while looping
   */
  function getObjects(name) {
    if (name === undefined) return ObjectManager.objects.slice();
    return ObjectManager.objects.filter(function (o) { return o.name === String(name); });
  }

  /**
   * true if the centres of a and b are closer than distance, across and up/down (default 80 pixels).
   * @param {DrawObject} a @param {DrawObject} b @param {number} [distance] @returns {boolean}
   */
  function isObjectNear(a, b, distance) {
    if (!(a instanceof DrawObject) || !(b instanceof DrawObject)) {
      warnOnce("isObjectNear() precisa de dois objetos criados com Draw.xxx().");
      return false;
    }
    const d = isNumber(distance) ? distance : 80;
    const dx = Math.abs((a.x + a.width / 2) - (b.x + b.width / 2));
    const dy = Math.abs((a.y + a.height / 2) - (b.y + b.height / 2));
    return dx < d && dy < d;
  }

  /**
   * Background for any game size: "stars", "sky", a colour ("#223344") or a picture ("fundo.png").
   * It stays after Game.clear(). Game.createBackground(null) takes it away.
   * @param {string|null} value
   */
  function createBackground(value) {
    requireGame("createBackground");
    if (value === null || value === undefined) { game.backdrop = null; return; }
    if (typeof value !== "string") {
      warnOnce('createBackground() recebe "stars", "sky", uma cor ou o nome de uma imagem.');
      return;
    }
    if (value === "stars") {
      const stars = [];
      for (let i = 0; i < 60; i++) stars.push({ x: Math.random(), y: Math.random(), r: random(0.5, 1.8) });
      game.backdrop = { type: "stars", stars: stars };
    } else if (value === "sky") {
      game.backdrop = { type: "sky" };
    } else if (/\.(png|jpe?g|gif|svg|webp)(\?.*)?$/i.test(value)) {
      game.backdrop = { type: "image", image: value };
      Renderer.getImage(value);
    } else {
      game.background = value;   // a colour
      game.backdrop = null;
    }
  }

  /* ======================================================================
   * 4. InputManager
   * ====================================================================== */

  const KEY_ALIASES = {
    up: "ArrowUp", arrowup: "ArrowUp",
    down: "ArrowDown", arrowdown: "ArrowDown",
    left: "ArrowLeft", arrowleft: "ArrowLeft",
    right: "ArrowRight", arrowright: "ArrowRight",
    space: "Space", " ": "Space", spacebar: "Space",
    enter: "Enter", return: "Enter",
    escape: "Escape", esc: "Escape",
    shift: "Shift", shiftleft: "Shift", shiftright: "Shift",
  };

  const PREVENT_DEFAULT_KEYS = new Set(["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"]);

  // Turn whatever the student wrote ("up", "A", "KeyA", " ") into a canonical name.
  function normalizeKeyName(name) {
    if (typeof name !== "string" || name.length === 0) return null;
    if (name === " ") return "Space";
    const lower = name.toLowerCase();
    if (KEY_ALIASES[lower]) return KEY_ALIASES[lower];
    if (/^[a-z]$/.test(lower)) return "Key" + lower.toUpperCase();
    if (/^[0-9]$/.test(lower)) return "Digit" + lower;
    if (/^key[a-z]$/.test(lower)) return "Key" + lower.charAt(3).toUpperCase();
    if (/^digit[0-9]$/.test(lower)) return "Digit" + lower.charAt(5);
    return null;
  }

  // Canonical name of a browser keyboard event (event.code first).
  function keyFromEvent(event) {
    const code = event.code;
    if (code) {
      if (code === "ShiftLeft" || code === "ShiftRight") return "Shift";
      if (code === "NumpadEnter") return "Enter";
      if (/^Numpad[0-9]$/.test(code)) return "Digit" + code.charAt(6);
      return code;
    }
    return normalizeKeyName(event.key); // very old browsers / synthetic events
  }

  function isTypingTarget(element) {
    if (!element) return false;
    const tag = element.tagName;
    return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || Boolean(element.isContentEditable);
  }

  const InputManager = {
    pressed: new Set(),
    justPressed: new Set(),
    justReleased: new Set(),
    holdCallbacks: [],   // { key, callback }
    downCallbacks: [],
    upCallbacks: [],
    listening: false,

    register(list, key, callback, fnName) {
      // Also accepts an object: Keyboard.onHold({ up: function () {...}, down: function () {...} })
      if (key !== null && typeof key === "object") {
        for (const name of Object.keys(key)) {
          this.register(list, name, key[name], fnName);
        }
        return;
      }
      checkFunction(callback, fnName);
      const canonical = normalizeKeyName(key);
      if (!canonical) {
        warnOnce("não conheço a tecla \"" + key + "\". Experimenta \"up\", \"space\", \"enter\" ou uma letra como \"a\".");
        return;
      }
      list.push({ key: canonical, callback: callback });
    },

    fire(list, key, label) {
      for (const entry of list.slice()) {
        if (entry.key === key) {
          if (!safeCall(label, entry.callback)) return;
        }
      }
    },

    onKeyDown(event) {
      const key = keyFromEvent(event);
      if (!key) return;
      if (PREVENT_DEFAULT_KEYS.has(key) && !isTypingTarget(document.activeElement)) {
        event.preventDefault();
      }
      if (event.repeat || this.pressed.has(key)) return;
      this.pressed.add(key);
      this.justPressed.add(key);
      this.fire(this.downCallbacks, key, "onKeyDown");
    },

    onKeyUp(event) {
      const key = keyFromEvent(event);
      if (!key) return;
      if (!this.pressed.has(key)) return;
      this.pressed.delete(key);
      this.justReleased.add(key);
      this.fire(this.upCallbacks, key, "onKeyUp");
    },

    releaseAll() {
      this.pressed.clear();
      this.justPressed.clear();
      this.justReleased.clear();
    },

    // Step 3 of an update: continuous callbacks for held keys.
    runHoldCallbacks() {
      for (const entry of this.holdCallbacks.slice()) {
        if (this.pressed.has(entry.key)) {
          if (!safeCall("onHold", entry.callback)) return false;
        }
      }
      return true;
    },

    endUpdate() {
      this.justPressed.clear();
      this.justReleased.clear();
    },

    listen() {
      if (this.listening) return;
      this.listening = true;
      const self = this;
      window.addEventListener("keydown", function (e) { self.onKeyDown(e); });
      window.addEventListener("keyup", function (e) { self.onKeyUp(e); });
      window.addEventListener("blur", function () { self.releaseAll(); });
    },

    clearCallbacks() {
      this.holdCallbacks = [];
      this.downCallbacks = [];
      this.upCallbacks = [];
    },
  };

  /** Call callback on every update while key is held. @param {string|object} key a key name, or an object { key: callback } @param {Function} [callback] */
  function onKey(key, callback) {
    InputManager.register(InputManager.holdCallbacks, key, callback, "onHold");
  }

  /** Call callback once when key is pressed. @param {string} key @param {Function} callback */
  function onKeyDown(key, callback) {
    InputManager.register(InputManager.downCallbacks, key, callback, "onKeyDown");
  }

  /** Call callback once when key is released. @param {string} key @param {Function} callback */
  function onKeyUp(key, callback) {
    InputManager.register(InputManager.upCallbacks, key, callback, "onKeyUp");
  }

  /** @param {string} key @returns {boolean} true if the key is held right now */
  function isKeyPressed(key) {
    const canonical = normalizeKeyName(key);
    if (!canonical) {
      warnOnce("não conheço a tecla \"" + key + "\".");
      return false;
    }
    return InputManager.pressed.has(canonical);
  }

  /* ======================================================================
   * 5. CollisionManager
   * ====================================================================== */

  // Text does not collide.
  function isCollidable(obj) {
    return obj instanceof DrawObject && obj.shape !== "text" && obj.visible && !obj.removed;
  }

  function overlaps(a, b) {
    if (a === b || !isCollidable(a) || !isCollidable(b)) return false;
    return a.x < b.x + b.width && a.x + a.width > b.x &&
           a.y < b.y + b.height && a.y + a.height > b.y;
  }

  /**
   * Strict AABB overlap (touching edges does not count).
   * With one object: true / false. With a list: the first object of the list
   * that touches, or null.
   * @param {DrawObject} a @param {DrawObject|DrawObject[]} b
   * @returns {boolean|DrawObject|null}
   */
  function checkCollision(a, b) {
    if (Array.isArray(b)) {
      for (const other of b) {
        if (overlaps(a, other)) return other;
      }
      return null;
    }
    return overlaps(a, b);
  }

  /* ======================================================================
   * 6. Timers (game time)
   * ====================================================================== */

  const Timers = {
    list: [],    // { id, remaining (s), callback }
    nextId: 1,

    add(ms, callback) {
      const id = this.nextId++;
      this.list.push({ id: id, remaining: Math.max(0, ms) / 1000, callback: callback });
      return id;
    },

    cancel(id) {
      this.list = this.list.filter(function (t) { return t.id !== id; });
    },

    process(dt) {
      for (const t of this.list) t.remaining -= dt;
      const due = this.list.filter(function (t) { return t.remaining <= 1e-9; });
      if (due.length === 0) return true;
      this.list = this.list.filter(function (t) { return t.remaining > 1e-9; });
      for (const t of due) {
        if (!safeCall("delay", t.callback)) return false;
      }
      return true;
    },

    clearAll() { this.list = []; },
  };

  /**
   * Run callback after ms milliseconds of game time (pauses with stopGame).
   * @param {number} ms @param {Function} callback @returns {number} timer id
   */
  function delay(ms, callback) {
    requireGame("delay");
    checkNumber(ms, "ms", "delay");
    checkFunction(callback, "delay");
    return Timers.add(isNumber(ms) ? ms : 0, callback);
  }

  /** @param {number} id timer id returned by delay() */
  function cancelDelay(id) {
    Timers.cancel(id);
  }

  /* ======================================================================
   * 7. GameUI
   * ====================================================================== */

  const HUD_FONT = "\"Courier New\", monospace";

  const GameUI = {
    score: 0,
    lives: 0,
    hudVisible: false,
    message: null,

    reset() {
      this.score = 0;
      this.lives = 0;
      this.hudVisible = false;
      this.message = null;
    },

    drawHud(ctx) {
      if (!this.hudVisible) return;
      ctx.save();
      const fontSize = Math.max(16, Math.min(24, Math.round(Math.min(game.width, game.height) * 0.035)));
      ctx.font = "bold " + fontSize + "px " + HUD_FONT;
      ctx.textBaseline = "top";
      ctx.shadowColor = "rgba(0, 0, 0, 0.8)";
      ctx.shadowBlur = 4;
      ctx.shadowOffsetX = 2;
      ctx.shadowOffsetY = 2;
      ctx.textAlign = "left";
      ctx.fillStyle = "white";
      ctx.fillText(window.demoTimerText || "00:00", 12, 10);
      const itemY = 12 + fontSize;
      const iconSize = fontSize;
      let itemX = 12;
      const appleIcon = Renderer.getImage("../lib/img/sprites/other/apple.png");
      const strawberryIcon = Renderer.getImage("../lib/img/sprites/other/strawberry.png");
      if (appleIcon.complete && appleIcon.naturalWidth) ctx.drawImage(appleIcon, itemX, itemY, iconSize, iconSize);
      itemX += iconSize + 4;
      ctx.fillStyle = "#ff4d5d";
      const appleCount = String(window.demoAppleCount || 0);
      ctx.fillText(appleCount, itemX, itemY);
      itemX += ctx.measureText(appleCount).width + 12;
      if (strawberryIcon.complete && strawberryIcon.naturalWidth) ctx.drawImage(strawberryIcon, itemX, itemY, iconSize, iconSize);
      itemX += iconSize + 4;
      const strawberryCount = String(window.demoStrawberryCount || 0);
      ctx.fillText(strawberryCount, itemX, itemY);
      ctx.fillStyle = "#ffe14d";
      ctx.fillText(String(this.score), 12, 12 + fontSize * 2);
      ctx.textAlign = "right";
      ctx.fillStyle = "white";
      const livesText = this.lives > 10 ? "Vidas: " + this.lives : "♥".repeat(this.lives);
      ctx.fillText(livesText, game.width - 12, 10);
      ctx.restore();
    },

    drawMessage(ctx) {
      if (this.message === null) return;
      const lines = this.message.split("\n");
      const size = 30;
      const lineHeight = size * 1.3;
      ctx.save();
      ctx.font = "bold " + size + "px " + HUD_FONT;
      let maxWidth = 0;
      for (const line of lines) maxWidth = Math.max(maxWidth, ctx.measureText(line).width);
      const panelW = Math.min(game.width - 20, maxWidth + 60);
      const panelH = lines.length * lineHeight + 40;
      const px = (game.width - panelW) / 2;
      const py = (game.height - panelH) / 2;
      ctx.fillStyle = "rgba(0, 0, 0, 0.75)";
      ctx.fillRect(px, py, panelW, panelH);
      ctx.strokeStyle = "rgba(255, 255, 255, 0.6)";
      ctx.lineWidth = 2;
      ctx.strokeRect(px, py, panelW, panelH);
      ctx.fillStyle = "white";
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      for (let i = 0; i < lines.length; i++) {
        // Lines after the first one are smaller (instructions).
        if (i === 1) ctx.font = "bold " + Math.round(size * 0.6) + "px " + HUD_FONT;
        ctx.fillText(lines[i], game.width / 2, py + 20 + i * lineHeight + (i > 0 ? 6 : 0), panelW - 20);
      }
      ctx.restore();
    },
  };

  /** @param {number} value */
  function setScore(value) {
    checkNumber(value, "value", "setScore");
    GameUI.score = isNumber(value) ? value : 0;
    GameUI.hudVisible = true;
  }

  /** @param {number} [value=1] */
  function addScore(value) {
    if (value === undefined) value = 1;
    checkNumber(value, "value", "addScore");
    if (isNumber(value)) GameUI.score += value;
    GameUI.hudVisible = true;
  }

  /** @returns {number} */
  function getScore() { return GameUI.score; }

  /** @param {number} value negative values become 0 */
  function setLives(value) {
    checkNumber(value, "value", "setLives");
    GameUI.lives = isNumber(value) ? Math.max(0, Math.floor(value)) : 0;
    GameUI.hudVisible = true;
  }

  /** @returns {number} */
  function getLives() { return GameUI.lives; }

  /** @param {string} text supports "\n" for several lines */
  function showMessage(text) { GameUI.message = String(text); }

  function hideMessage() { GameUI.message = null; }

  /* ======================================================================
   * 8. GameEngine
   * ====================================================================== */

  const Engine = {
    running: false,
    accumulator: 0,
    lastTime: null,
    frameId: null,
    updateCallbacks: [],

    // Steps 1-5 of one fixed update (see the spec, section 2.2).
    update() {
      ObjectManager.applySpeeds();
      if (!Timers.process(STEP)) return;
      if (!InputManager.runHoldCallbacks()) return;
      for (const callback of this.updateCallbacks.slice()) {
        if (!safeCall("onUpdate", callback, [STEP])) return;
      }
      InputManager.endUpdate();
    },

    frame(now) {
      this.frameId = window.requestAnimationFrame(this.boundFrame);
      if (this.lastTime === null) this.lastTime = now;
      const elapsed = clamp((now - this.lastTime) / 1000, 0, MAX_FRAME_TIME);
      this.lastTime = now;
      syncSize();

      if (this.running) {
        this.accumulator += elapsed;
        let updates = 0;
        // The small epsilon avoids losing an update to floating-point error.
        while (this.running && this.accumulator >= STEP - 1e-9 && updates < MAX_UPDATES_PER_FRAME) {
          this.update();
          this.accumulator -= STEP;
          updates++;
        }
        if (updates === MAX_UPDATES_PER_FRAME) this.accumulator = 0; // drop the backlog
      }
      Renderer.render();
    },

    startLoop() {
      this.boundFrame = this.frame.bind(this);
      this.lastTime = null;
      this.frameId = window.requestAnimationFrame(this.boundFrame);
    },

    stopLoop() {
      if (this.frameId !== null) window.cancelAnimationFrame(this.frameId);
      this.frameId = null;
    },

    start() {
      if (this.running) return;
      this.running = true;
      this.accumulator = 0;
      this.lastTime = null; // no "jump" after a pause
    },

    stop() {
      this.running = false;
    },

    // Reset the world (keeps callbacks and running state).
    clearWorld() {
      ObjectManager.removeAll();
      Timers.clearAll();
      GameUI.reset();
      InputManager.releaseAll();
    },
  };

  /**
   * Create the canvas and start the render loop (updates need startGame()).
   * @param {object} [options] width and height (default: the window size), background ("#000000"), title
   */
  function createGame(options) {
    const o = options || {};
    if (game) {
      warnOnce("createGame() foi chamado mais do que uma vez. O jogo anterior foi substituído.");
      Engine.stopLoop();
      Engine.stop();
      Engine.clearWorld();
      Engine.updateCallbacks = [];
      InputManager.clearCallbacks();
      if (game.canvas.parentNode) game.canvas.parentNode.removeChild(game.canvas);
      game = null;
    }

    const width = isNumber(o.width) && o.width > 0 ? Math.round(o.width) : window.innerWidth;
    const height = isNumber(o.height) && o.height > 0 ? Math.round(o.height) : window.innerHeight;

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    canvas.style.maxWidth = "100%";
    canvas.style.height = "auto";
    canvas.style.display = "block";
    canvas.setAttribute("tabindex", "0");
    canvas.addEventListener("click", function () { canvas.focus(); });

    const container = document.getElementById("jszerojogo");
    (container || document.body).appendChild(canvas);

    if (typeof o.title === "string") document.title = o.title;

    game = {
      canvas: canvas,
      ctx: canvas.getContext("2d"),
      width: width,
      height: height,
      background: o.background || "#000000",
      backdrop: null,   // set by createBackground()
    };

    api.width = width;
    api.height = height;

    InputManager.listen();
    Engine.startLoop();
  }

  /** Keep Game.width / Game.height and the real game area in sync (students may change them). */
  function syncSize() {
    if (!game) return;
    const w = api.width, h = api.height;
    if (w !== game.width || h !== game.height) {
      if (isNumber(w) && isNumber(h) && w > 0 && h > 0) {
        game.width = game.canvas.width = Math.round(w);
        game.height = game.canvas.height = Math.round(h);
      } else {
        warnOnce("width e height têm de ser números maiores que 0.");
      }
    }
    api.width = game.width;
    api.height = game.height;
  }

  /**
   * Turn updates on (idempotent).
   * With a function, calls it first, to put everything at the beginning: Game.startGame(start).
   * Restarting is the same call after Game.clear(): function restart() { Game.clear(); Game.startGame(start); }
   * @param {Function} [setup]
   */
  function startGame(setup) {
    requireGame("startGame");
    if (setup !== undefined) {
      checkFunction(setup, "startGame");
      setup();
    }
    Engine.start();
  }

  /** Turn updates off; drawing continues (idempotent). */
  function stopGame() {
    requireGame("stopGame");
    Engine.stop();
  }

  /** Reset the world: objects, delays, message, score, HUD, keys. */
  function clear() {
    requireGame("clear");
    Engine.clearWorld();
  }

  /** @returns {boolean} true if updates are running */
  function isRunning() {
    return Engine.running;
  }

  /** Register a function called 60 times per second. @param {Function} callback receives deltaTime (s) */
  function onUpdate(callback) {
    checkFunction(callback, "onUpdate");
    Engine.updateCallbacks.push(callback);
  }

  /* ======================================================================
   * 9. Public API
   * ====================================================================== */

  // What students see first when they print Game: the essentials.
  // The rest lives in groups (Game.score, Game.lives, Game.delay).
  // Draw and Keyboard are separate globals, outside Game, and so are the loose functions below.
  const api = {
    startGame: startGame,
    // Plain properties. Changing Game.width / Game.height resizes the game area (see syncSize).
    width: 0,
    height: 0,
    randomPosition: randomPosition,
    onUpdate: onUpdate,
    checkCollision: checkCollision,
    isObjectNear: isObjectNear,
    isRunning: isRunning,
    getObjects: getObjects,
    createBackground: createBackground,
    delay: Object.freeze({
      add: delay,
      cancel: cancelDelay,
    }),
    createGame: createGame,
    stopGame: stopGame,
    clear: clear,
    // Groups with the more specific functions
    score: Object.freeze({
      set: setScore,
      add: addScore,
      get: getScore,
    }),
    lives: Object.freeze({
      set: setLives,
      get: getLives,
    }),
  };

  // Helpers available everywhere, without "Game."
  window.Keyboard = Object.freeze({
    onHold: onKey,          // runs on every update while the key is held
    onDown: onKeyDown,      // runs once when the key is pressed
    onUp: onKeyUp,          // runs once when the key is released
    isPressed: isKeyPressed,
  });
  window.Draw = Object.freeze({
    square: drawSquare,
    rectangle: drawRectangle,
    circle: drawCircle,
    triangle: drawTriangle,
    image: drawImage,
    text: drawText,
  });
  // Loose functions, used on their own: if (luck()) { ... }, loop(5, function () { ... }), showMessage("GAME OVER")
  window.random = random;
  window.randomNum = randomNum;
  window.loop = loop;
  window.luck = luck;
  window.showMessage = showMessage;
  window.hideMessage = hideMessage;

  window.Game = api;
})();
