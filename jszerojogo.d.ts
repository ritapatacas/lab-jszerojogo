// Type definitions for jszerojogo: they give editors (VS Code) autocompletion and hints.
// The library itself is plain JavaScript (see jszerojogo.js).

/** A key name: "up", "down", "left", "right", "space", "enter", "shift", "esc", a letter like "a" or a digit like "1" (small or capital letters). */
type KeyName =
  | "up" | "down" | "left" | "right"
  | "space" | "enter" | "shift" | "esc"
  | (string & {});

/** Several keys at once: { left: function () {...}, right: function () {...} } */
type KeyHandlers = { [key in KeyName]?: () => void };

interface DrawOptions {
  /** Left edge. Default: centred. */
  x?: number;
  /** Top edge. Default: centred. */
  y?: number;
  /** Instead of x and y: "random" (anywhere in the game area) or "center". */
  position?: "random" | "center";
  /** Default 32. */
  width?: number;
  /** Default 32. */
  height?: number;
  /** "blue", "red", "yellow", "white", "dark" (the course colours) or any colour code like "#ff8800". Default "white". */
  color?: string;
  /** Hidden objects are not drawn and don't collide. Default true. */
  visible?: boolean;
  /** Pixels moved on every update. Default 0. */
  speedX?: number;
  /** Pixels moved on every update. Default 0. */
  speedY?: number;
  /** Mirrors the object left <-> right. Default false. */
  flipX?: boolean;
  /** Mirrors the object top <-> bottom. Default false. */
  flipY?: boolean;
  /** Bounces on the edges of the game area (use it with speedX / speedY). Default false. */
  bounce?: boolean;
  /** A name: helps you debug, and Game.getObjects("coin") finds all the objects with it. */
  name?: string;
}

interface SquareOptions extends Omit<DrawOptions, "width" | "height"> {
  /** Side length. Default 32. */
  size?: number;
}

interface CircleOptions extends Omit<DrawOptions, "width" | "height"> {
  /** Default 16. x, y is the top-left corner of the box around the circle. */
  radius?: number;
}

/** Without a size, the picture's own (a tiny one, up to 24 pixels, shows at twice its size; a big one is made smaller, to 64). Give only width (or only height) and the other side follows the picture's proportion. */
type ImageOptions = DrawOptions;

interface TextOptions extends Omit<DrawOptions, "width" | "height"> {
  /** Font size. Default 20. */
  size?: number;
  font?: string;
  bold?: boolean;
  /** "center" and "right" use x as the centre / right edge. */
  align?: "left" | "center" | "right";
}

/** Anything created with Draw: square, rectangle, circle, triangle, image or text. */
interface DrawObject {
  x: number;
  y: number;
  width: number;
  height: number;
  color: string;
  image: string | HTMLImageElement | null;
  visible: boolean;
  speedX: number;
  speedY: number;
  /** Pixels moved by moveUp(), moveDown(), moveLeft() and moveRight(). Default 4: player.speed = 8 */
  speed: number;
  /** What a colour object looks like. Collisions always use the rectangle around it. Text never collides. */
  shape: "rect" | "circle" | "triangle" | "text";
  /** true = drawn mirrored left <-> right (collisions don't change). */
  flipX: boolean;
  /** true = drawn mirrored top <-> bottom (collisions don't change). */
  flipY: boolean;
  /** The pictures of an animation (Draw.image with a list). Empty if there is no list. */
  frames: string[];
  /** true = bounces on the edges of the game area. */
  bounce: boolean;
  name: string;
  /** Only for Draw.text objects: label.text = "Level 2" */
  text: string;
  /** Size: the side of a square, the width of a circle, the font size of a text. Changing it keeps the centre: player.size = 64 */
  size: number;
  /** Points of this object. Starts at 0. Shown at the top of the screen once used (two objects: one in each corner). */
  score: number;
  /** Lives of this object. Starts at 0, never below 0. Shown as hearts at the top: player.lives = 3 */
  lives: number;
  /** Adds points (no value adds 1): player.addScore(10) */
  addScore(value?: number): DrawObject;
  /** Takes one life away: player.loseLife(); then if (player.lives === 0) { ... } */
  loseLife(): DrawObject;
  /** true after remove() */
  readonly removed: boolean;
  /** Moves player.speed pixels up (4 by default). Use it in Keyboard.onHold: up: function () { player.moveUp(); } */
  moveUp(): DrawObject;
  /** Moves player.speed pixels down. */
  moveDown(): DrawObject;
  /** Moves player.speed pixels left. */
  moveLeft(): DrawObject;
  /** Moves player.speed pixels right. */
  moveRight(): DrawObject;
  /** Moves the object: xSpeed pixels right, ySpeed pixels down. */
  move(xSpeed: number, ySpeed: number): DrawObject;
  /** Jumps to a place. */
  setPosition(x: number, y: number): DrawObject;
  setColor(color: string): DrawObject;
  /** A picture (file name, web address or image element), or a folder of sprites, which starts its animation. null goes back to the colour. */
  setImage(image: string | HTMLImageElement | null): DrawObject;
  /** Changes the picture every ms milliseconds (500 = half a second), cycling through the list given to Draw.image(). Calling it again keeps the timing. */
  animate(ms: number): DrawObject;
  /** All the pictures of a folder of sprites: player.animate("sprites/characters/robot/blue/up"). ms: the time of each picture (100 if not given). */
  animate(folder: string, ms?: number): DrawObject;
  /** The same with another list of pictures, for example one for each arrow key: player.animate(walkLeft, 100). Calling it again keeps the timing. */
  animate(list: List | (string | HTMLImageElement)[], ms: number): DrawObject;
  /** Stops the animation and keeps the picture that is showing. */
  stopAnimation(): DrawObject;
  /** Shows the object. With ms, it hides itself after ms milliseconds (1000 = 1 second): supercoin.show(3000). Calling it again starts the count from zero. */
  show(ms?: number): DrawObject;
  /** Hides the object (and cancels a show(ms) count). */
  hide(): DrawObject;
  /** Jumps to a random place in the game area. */
  getNewPosition(): DrawObject;
  /** With a name: the object with that name it is touching, or null. let coin = player.touching("coin"); */
  touching(name: string): DrawObject | null;
  /** With another object: true if they touch. player.touching(enemy) */
  touching(other: DrawObject): boolean;
  /** true or false: player.isTouching(enemy), player.isTouching(coins) (any object of the list) or player.isTouching("coin") (anything with that name). */
  isTouching(what: DrawObject | DrawObject[] | string): boolean;
  /** true if the new x keeps it on the screen (ask before moving):
   *  if (player.staysOnScreenX(player.x + xSpeed)) { player.x = player.x + xSpeed; } */
  staysOnScreenX(x: number): boolean;
  /** true if the new y keeps it on the screen: if (player.staysOnScreenY(player.y + ySpeed)) { ... } */
  staysOnScreenY(y: number): boolean;
  /** true if the new x and y both keep it on the screen: player.staysOnScreen(player.x + 4, player.y) */
  staysOnScreen(x: number, y: number): boolean;
  /** true if the new x takes it out of the screen (for bouncing):
   *  if (enemy.isOnWallX(enemy.x + enemy.speedX)) { enemy.speedX = -enemy.speedX; } */
  isOnWallX(x: number): boolean;
  /** true if the new y takes it out of the screen: if (enemy.isOnWallY(enemy.y + enemy.speedY)) { ... } */
  isOnWallY(y: number): boolean;
  /** The object of the list (or with that name) it is touching, or null. Inside the if: if (player.isTouching(coins)) { player.getTouching(coins).getNewPosition(); } */
  getTouching(what: List | DrawObject[] | string): DrawObject | null;
  /** true if the other object is closer than distance pixels (centre to centre, default 80): coin.isNear(player) */
  isNear(other: DrawObject, distance?: number): boolean;
  /** Blinks for ms milliseconds (1000 = 1 second). It still touches things while blinking. */
  blink(ms: number): DrawObject;
  /** true while the object is blinking. */
  isBlinking(): boolean;
  /** Deletes the object from the game (Game.getObjects stops listing it). Also take it out of your own arrays. */
  remove(): DrawObject;
}

interface CreateGameOptions {
  /** Default: window width. */
  width?: number;
  /** Default: window height. */
  height?: number;
  /** Default "#000000" (black). */
  background?: string;
  /** Browser tab title. */
  title?: string;
}

/** The game made with newGame() in engine.js. Write game.start and game.run in game.js: engine.js calls them (startFunction, runFunction). */
interface TumoGame {
  /** Write it: game.start = function () { ... } (creates the objects). engine.js runs it once, at the beginning. Calling game.start() again starts over. */
  start: () => void;
  /** Write it: game.run = function () { ... } (the rules of the game). engine.js runs it 60 times per second. */
  run: () => void;
  /** Size of the game screen. You can change them: game.width = 800; */
  width: number;
  height: number;
  /** The end of the game: stops it and shows the message. game.over("GAME OVER"). game.start() starts again. */
  over(message?: string): void;
  /** Pauses the game (the screen stays visible). game.start() starts again. */
  stop(): void;
  /** true if the game is running. */
  isRunning(): boolean;
  /** Background: "stars", "sky", a colour or a picture ("fundo.png"). */
  background(value: "stars" | "sky" | string | null): void;
  /** Runs the function after ms milliseconds (1000 = 1 second). */
  delay(ms: number, func: () => void): number;
  /** A list with all the objects in the game. With a name, only the objects with that name. */
  getObjects(name?: string): DrawObject[];
}

/** Makes the game screen and gives back the game: let game = newGame(); (in engine.js) */
declare function newGame(options?: CreateGameOptions): TumoGame;
/** When game.js has been read, runs the function once and turns the game on: startFunction(game.start); (in engine.js) */
declare function startFunction(func: () => void): void;
/** When game.js has been read, runs the function 60 times per second: runFunction(game.run); (in engine.js) */
declare function runFunction(func: () => void): void;

declare const Game: {
  /** Starts the game (updates, keys, speeds and delays start working). With a function, calls it first: Game.startGame(start). */
  startGame(setup?: () => void): void;
  /** Size of the game screen. You can change them: Game.width = 800; */
  width: number;
  height: number;
  /** Moves an object to a random place on the screen. */
  randomPosition(obj: DrawObject): void;
  /** Runs the function 60 times per second while the game is running. */
  onUpdate(func: (deltaTime: number) => void): void;
  /** true if the two objects overlap (touching only an edge doesn't count). */
  checkCollision(a: DrawObject, b: DrawObject): boolean;
  /** Give a list as the second argument: you get the first object of the list that touches, or null. */
  checkCollision(a: DrawObject, list: DrawObject[]): DrawObject | null;
  /** true if a and b are closer than distance pixels (centre to centre, across and up/down). Default 80. */
  isObjectNear(a: DrawObject, b: DrawObject, distance?: number): boolean;
  /** true if the game is running (startGame was called and not stopGame). */
  isRunning(): boolean;
  /** A list with all the objects in the game. With a name, only the objects with that name: Game.getObjects("coin"). */
  getObjects(name?: string): DrawObject[];
  /** Background for any game size: "stars", "sky", a colour or a picture ("fundo.png"). It stays after Game.clear(). null takes it away. */
  createBackground(value: "stars" | "sky" | string | null): void;

  delay: {
    /** Runs the function after ms milliseconds of game time (1000 = 1 second). Returns an id. */
    add(ms: number, func: () => void): number;
    cancel(id: number): void;
  };

  /** Makes the game screen. Always call this first. */
  createGame(options?: CreateGameOptions): void;
  /** Pauses the game (the screen stays visible). */
  stopGame(): void;
  /** The end of the game: stops it and shows the message. Game.gameOver("GAME OVER")
   *  To start again, call Game.restart(), for example on a key. */
  gameOver(message?: string): void;
  /** Starts again from the beginning: clears everything and runs your start() again.
   *  In Keyboard.onHold: enter: function () { if (Game.isGameOver) { Game.restart(); } } */
  restart(): void;
  /** true after Game.gameOver(), until the game starts again: if (Game.isGameOver) { Game.restart(); } */
  readonly isGameOver: boolean;
  /** Removes everything to start over (your key and update functions stay). */
  clear(): void;

  score: {
    set(value: number): void;
    /** Adds to the score (no value adds 1). */
    add(value?: number): void;
    get(): number;
  };

  lives: {
    /** Never below 0. */
    set(value: number): void;
    get(): number;
  };

};

/** Creates everything you see. Objects are drawn automatically, in the order you create them.
 *  With nothing inside, Draw.square() is a white 32 x 32 square in the centre: change it later (player.color = "blue"). */
declare const Draw: {
  square(options?: SquareOptions): DrawObject;
  rectangle(options?: DrawOptions): DrawObject;
  circle(options?: CircleOptions): DrawObject;
  /** Points up. */
  triangle(options?: DrawOptions): DrawObject;
  /** A picture: a file name ("sprites/characters/pacman/pacman.png"), a web address or an image element. */
  /** Or a folder of sprites, which moves by itself: Draw.image("sprites/characters/robot/blue/up", { position: "center" }). */
  /** A picture, or a list of pictures (newList) for an animation: Draw.image(walk, { position: "center" }). */
  image(image: string | HTMLImageElement | List | string[], options?: ImageOptions): DrawObject;
  /** Text. Change it later with label.text = "...". */
  text(text: string | number, options?: TextOptions): DrawObject;
};

declare const Keyboard: {
  /** Runs again and again WHILE the key is held. Also accepts an object with several keys: Keyboard.onHold({ up: player.moveUp }).
   *  Written inside game.start, the keys are made again with the new objects each time the game starts over. */
  onHold(keys: KeyHandlers): void;
  onHold(key: KeyName, func: () => void): void;
  /** Runs ONCE when the key is pressed. */
  onDown(keys: KeyHandlers): void;
  onDown(key: KeyName, func: () => void): void;
  /** Runs ONCE when the key is released. */
  onUp(keys: KeyHandlers): void;
  onUp(key: KeyName, func: () => void): void;
  /** true WHILE the key is held, so it keeps happening: if (Keyboard.isPressed("up")) { player.moveUp(); } (in game.run) */
  isPressed(key: KeyName): boolean;
  /** true only ONCE, when the key goes down: if (Keyboard.wasPressed("space")) { ... } (in game.run) */
  wasPressed(key: KeyName): boolean;
};

/** Whole number from min to max, BOTH included. */
declare function randomNum(min: number, max: number): number;
/** Runs the function a number of times: loop(5, function () { ... }). It receives the turn: 0, 1, 2... */
declare function loop(times: number, func: (turn: number) => void): void;

/** A list made with newList(): drawn objects, or the pictures of an animation. Game.clear() and the restart after gameOver take the objects out; the pictures stay. */
interface List extends Array<DrawObject> {
  /** Puts an object in the list and gives it back: coins.add(Draw.circle()) */
  add<T extends DrawObject>(obj: T): T;
  /** Puts a picture in the list, for an animation: walk.add("img/walk-1.png") */
  add(picture: string | HTMLImageElement): string | HTMLImageElement;
  /** Takes the object out of the list and off the screen: coins.remove(player.getTouching(coins)) */
  remove(obj: DrawObject | null): List;
  /** How many objects are in the list: if (coins.count() === 0) { ... } */
  count(): number;
}
/** A new, empty list: let coins = newList();  loop(5, function () { coins.add(Draw.circle()); }); */
declare function newList(): List;
/** Decimal number from min up to (not including) max. */
declare function random(min: number, max: number): number;
/** Big message in the middle of the screen: showMessage("GAME OVER"). "\n" = new line. */
declare function showMessage(text: string): void;
/** Hides the big message. */
declare function hideMessage(): void;

/** true or false at random, like flipping a coin: if (luck()) { ... } */
declare function luck(): boolean;

