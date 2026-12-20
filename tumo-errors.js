/*  Friendly error messages for students, in Portuguese.
    Used by the editor (index.html) and by the editable code blocks in the students' pages.

      TumoErrors.explain(message, { code: ..., line: ..., win: ... })  -> a hint ("" if there is none)

    message: the browser's error message ("Unexpected identifier 'x'", "enmy is not defined"...)
    code:    the code that was run (to look at the line of the error and to suggest names from it)
    line:    the line of the error in that code (1 = first line), if known
    win:     optional, the window the code ran in (to suggest names from Game, Draw and Keyboard)

    The hint may have `code` in backticks: TumoErrors.toHtml(hint) turns it into <code> (escaped).
    A hint says the problem first and then, after "\n→ ", what to do: toHtml puts that part on its own line, highlighted.
    No AI here: the browser's message plus the line of code are enough for the usual mistakes.
*/
(function () {
  var KEYWORDS = ["let", "const", "var", "function", "return", "if", "else", "for", "while", "do", "break",
                  "continue", "switch", "case", "default", "true", "false", "null", "undefined", "new",
                  "this", "of", "in", "typeof", "instanceof", "void", "delete", "async", "await", "yield"];
  var LIBRARY = ["newGame", "Game", "Draw", "Keyboard", "Math", "console"];
  // The functions of Game, Draw and Keyboard (jszerojogo.d.ts), to say "gameOver is Game's: Game.gameOver()".
  var OWNED = {
    Game: ["createGame", "startGame", "onUpdate", "gameOver", "restart", "clear", "stopGame", "delay", "createBackground", "getObjects", "randomPosition", "isObjectNear", "isRunning"],
    Draw: ["square", "rectangle", "circle", "triangle", "image", "text"],
    Keyboard: ["onHold", "onDown", "onUp", "onKeyDown", "onKeyUp", "isPressed", "wasPressed"]
  };
  // The functions of the library used on their own.
  var LOOSE = ["loop", "luck", "newList", "random", "randomNum", "showMessage", "hideMessage"];
  function ownerOf(name) {
    for (var k in OWNED) if (OWNED[k].indexOf(name) >= 0) return k;
    return "";
  }
  // The properties and functions of a drawn object (player, enemy...) and of the game, from jszerojogo.d.ts.
  var PROPERTIES = ["x", "y", "width", "height", "color", "image", "visible", "speedX", "speedY", "shape",
                    "flipX", "flipY", "frames", "bounce", "name", "text", "size", "radius",
                    "score", "lives", "speed"];
  var METHODS = ["move", "setPosition", "setColor", "setImage", "animate", "stopAnimation", "show", "hide",
                 "getNewPosition", "touching", "isTouching", "getTouching", "blink", "isBlinking", "remove",
                 "addScore", "loseLife", "isNear", "moveUp", "moveDown", "moveLeft", "moveRight",
                 "staysOnScreen", "staysOnScreenX", "staysOnScreenY", "isOnWallX", "isOnWallY",
                 // and the ones of the game made with newGame()
                 "start", "run", "stop", "background", "delay"];

  function isKeyword(w) { return KEYWORDS.indexOf(w) >= 0; }

  // The code without strings and comments (each character replaced by a space, so positions stay the same).
  function blank(code) {
    var out = "", i = 0, n = code.length;
    while (i < n) {
      var c = code[i], d = code[i + 1];
      if (c === "/" && d === "/") { while (i < n && code[i] !== "\n") { out += " "; i++; } continue; }
      if (c === "/" && d === "*") {
        out += "  "; i += 2;
        while (i < n && !(code[i] === "*" && code[i + 1] === "/")) { out += code[i] === "\n" ? "\n" : " "; i++; }
        if (i < n) { out += "  "; i += 2; }
        continue;
      }
      if (c === '"' || c === "'" || c === "`") {
        out += c; i++;
        while (i < n && code[i] !== c && (c === "`" || code[i] !== "\n")) {
          if (code[i] === "\\") { out += " "; i++; }
          if (i < n) { out += code[i] === "\n" ? "\n" : " "; i++; }
        }
        if (i < n && code[i] === c) { out += c; i++; }
        continue;
      }
      out += c; i++;
    }
    return out;
  }

  // Looks for brackets ( ) { } [ ] that don't match. Columns start at 1.
  // -> { extra: ")", line, col } | { wrong: "}", expected: ")", line, col, open: "(", openLine, openCol }
  //    | { open: "{", line, col } | null
  function brackets(code) {
    var text = blank(code), stack = [], line = 1, lineStart = 0;
    var pairs = { ")": "(", "}": "{", "]": "[" };
    var closes = { "(": ")", "{": "}", "[": "]" };
    for (var i = 0; i < text.length; i++) {
      var c = text[i];
      if (c === "\n") { line++; lineStart = i + 1; }
      else if (c === "(" || c === "{" || c === "[") stack.push({ c: c, line: line, col: i - lineStart + 1 });
      else if (pairs[c]) {
        var top = stack.pop();
        if (!top) return { extra: c, line: line, col: i - lineStart + 1 };
        if (top.c !== pairs[c]) return { wrong: c, expected: closes[top.c], line: line, col: i - lineStart + 1, open: top.c, openLine: top.line, openCol: top.col };
      }
    }
    var last = stack.pop();
    return last ? { open: last.c, line: last.line, col: last.col } : null;
  }

  function indentOf(text) { return /^[ \t]*/.exec(text)[0].replace(/\t/g, "  ").length; }

  /*  Blocks written with [ ] or ( ) instead of { }, after an if, an else, a function...:  if (a) [ ... ]
      Also every step of the way to fix it, one character at a time:  {[ ... ]   {[ ... }   { ... ]   { ... ]}
      text: without strings and comments (blank).
      -> [{ key, at, length, of: "do `if (...)`", edits: [{ at, char: "[", to: "{" }] }]   (to: "" = delete it) */
  function wrongBlocks(text) {
    var found = [], re = /\b(?:(if|while|for)\s*\(|(function)\b\s*[\w$]*\s*\(|(else)\b(?!\s*if\b))/g, m;
    function after(open) {   // the index of the ) of this (
      for (var i = open, level = 0; i < text.length; i++) {
        if (text[i] === "(") level++;
        else if (text[i] === ")" && --level === 0) return i;
      }
      return -1;
    }
    function leftOpen(close, before) {   // is there something outside, still open, that this character closes?
      var open = close === ")" ? "(" : "[", part = text.slice(0, before);
      return part.split(open).length > part.split(close).length;
    }
    function apply(edits) {
      var chars = text.split("");
      edits.forEach(function (e) { chars[e.at] = e.to; });
      return chars.join("");
    }
    while ((m = re.exec(text))) {
      var end = m[3] ? m.index + 3 : after(m.index + m[0].length - 1);
      if (end < 0) continue;
      // The brackets that open the block: the ones up to the end of the line.
      var run = /^\s*[\[{(](?:\s*[\[{(])*(?=[ \t]*(?:\r?\n|$))/.exec(text.slice(end + 1)) || /^\s*[\[{]/.exec(text.slice(end + 1));
      if (!run) continue;
      var opens = [], edits = [], i, c;
      for (i = 0; i < run[0].length; i++) if (/\S/.test(run[0][i])) opens.push({ at: end + 1 + i, char: run[0][i] });
      if (!opens.some(function (o) { return o.char !== "{"; })) opens = opens.slice(0, 1);
      var wrong = opens.filter(function (o) { return o.char !== "{"; }), brace = wrong.length < opens.length;
      if (wrong.length && !/^[ \t]*(?:\r?\n|$)/.test(text.slice(end + 1 + run[0].length)) && m[1] !== "if") continue;
      wrong.forEach(function (o, n) { edits.push({ at: o.at, char: o.char, to: brace || n ? "" : "{" }); });

      // What closes it: the first one that closes nothing inside the block, and the ones stuck to it.
      var closes = [], level = 0;
      for (i = opens[opens.length - 1].at + 1; i < text.length; i++) {
        c = text[i];
        if (/[\[{(]/.test(c)) level++;
        else if (/[\]})]/.test(c) && --level < 0) {
          closes.push({ at: i, char: c });
          while (closes.length < Math.max(2, opens.length) && /^[ \t]*[\]})]/.test(text.slice(i + 1, i + 40))) {
            i += /^[ \t]*/.exec(text.slice(i + 1))[0].length + 1;
            closes.push({ at: i, char: text[i] });
          }
          break;
        }
      }
      var first = closes[0], second = closes[1];
      if (first && opens.length > 1) {
        var mine = closes.filter(function (k) { return k.char === "}" || wrong.some(function (o) { return (o.char === "(" ? ")" : "]") === k.char; }); });
        var keep = mine.filter(function (k) { return k.char === "}"; })[0];
        mine.forEach(function (k, n) { if (k !== keep && k.char !== "}") edits.push({ at: k.at, char: k.char, to: keep || n ? "" : "}" }); });
      } else if (first && first.char === "}") {
        if (second && second.char === "]" && !leftOpen("]", m.index)) edits.push({ at: second.at, char: "]", to: "" });
      } else if (first) {
        // (with a { that is right, only a ] or ) alone at the start of its line, that closes nothing outside)
        var alone = !text.slice(text.lastIndexOf("\n", first.at) + 1, first.at).trim();
        if (wrong.length || alone && !leftOpen(first.char, m.index)) {
          var change = { at: first.at, char: first.char, to: "}" };
          if (second && second.char === "}" && brackets(apply(edits.concat(change)))) change.to = "";   // the } is already there
          edits.push(change);
        }
      }
      if (edits.length)
        found.push({ key: "block:" + text.slice(m.index, end + 1).replace(/\s+/g, ""), at: m.index, length: end + 1 - m.index, edits: edits,
                     of: m[3] ? "do `else`" : m[2] ? "da `function ()`" : "do `" + m[1] + " (...)`" });
    }
    return found;
  }
  // What is wrong and what to do about it, from where the student is now.
  function blockHint(line, of, edits) {
    var opening = edits[0].char === "[" || edits[0].char === "(", first = edits[0], why, upper = of.charAt(0).toUpperCase() + of.slice(1);
    if (opening && first.to) why = "Depois " + of + " da linha " + line + " vai uma chaveta `{`, não um parêntese " + (first.char === "[" ? "reto" : "curvo") + " `" + first.char + "`.";
    else if (opening) why = "Na linha " + first.line + " há um `" + first.char + "` a mais: o bloco " + of + " abre só com a chaveta `{`.";
    else why = upper.replace(/^Do /, "O ").replace(/^Da /, "A ") + " da linha " + line + " abre com uma chaveta `{`, por isso fecha com `}`, não com `" + first.char + "`.";
    var todo = edits.map(function (e, n) {
      var where = " `" + e.char + "`" + (n && e.line === edits[n - 1].line || !n && opening ? "" : " da linha " + e.line);
      return e.to ? "troca o" + where + " por `" + e.to + "`" : "apaga o" + where;
    });
    // "Troca o `[` por `{`, e o `]` da linha 66 por `}`": the verb only once
    var text = todo.reduce(function (all, part, n) {
      var verb = part.split(" ")[0];
      return n ? all + ", e " + (todo[n - 1].split(" ")[0] === verb ? part.slice(verb.length + 1) : part) : part;
    }, "");
    return why + "\n→ " + text.charAt(0).toUpperCase() + text.slice(1) + ".";
  }

  // "GAME OVER   without the other quote: the first place where the code can be read again (or where the next error is another one).
  function quoteChange(code, line, T) {
    var from = T.lineFrom(line), src = code.slice(from, T.lineEnd(from)), left = openQuote(src), k;
    if (!left) return null;
    var open = left.at, quote = left.quote;
    var was = syntaxError(code), best = null;
    for (k = open + 2; k <= src.length && !best; k++) {
      if (k < src.length && !/[,)};\s]/.test(src[k])) continue;
      if (/\s/.test(src[k] || "") && !/^\s*[,)}]/.test(src.slice(k))) continue;
      var t = T.put(from + k, 0, quote);
      if (!syntaxError(applied(code, t))) best = t;
    }
    if (best) return best;
    // color: red"   the quote that is there is the one that closes
    var word = /([A-Za-zÀ-ú][\w .\/-]*)$/.exec(src.slice(0, open));
    if (word) { var t2 = T.put(from + word.index, 0, quote); if (syntaxError(applied(code, t2)) !== was) return t2; }
    return null;
  }

  // ---- Repairing blocks: what each function looks like in the guides decides where a bracket goes ----
  /*  The functions as the guides build them (every step that changes where a line goes). From here comes what each line is
      usually inside of: "player.x = player.x + xSpeed" in "if (player.staysOnScreenX(...))" or in player.move... */
  var GUIDE = [
    "let start = function () {\nplayer = Draw.square();\nplayer.lives = 3;\nplayer.score = 0;\nplayer.speedX = 2;\nplayer.flipX = true;\nspeed = 5;\nplayer.move = function () {\nplayer.x = player.x + xSpeed;\nplayer.y = player.y + ySpeed;\n};\nplayer.move = function () {\nif (player.staysOnScreenX(player.x + xSpeed)) {\nplayer.x = player.x + xSpeed;\n}\nif (player.staysOnScreenY(player.y + ySpeed)) {\nplayer.y = player.y + ySpeed;\n}\n};\nenemy.speedX = 2;\nenemy.speedY = 2;\nif (luck()) {\nenemy.speedX = -enemy.speedX;\n}\nif (luck()) {\nenemy.speedY = -enemy.speedY;\n}\nloop(5, function () {\ncoins.add(Draw.circle());\n});\nenemies.add(enemy);\n};",
    "let bounceEnemy = function () {\nif (enemy.isOnWallX(enemy.x + enemy.speedX)) {\nenemy.speedX = -enemy.speedX;\n}\nif (enemy.isOnWallY(enemy.y + enemy.speedY)) {\nenemy.speedY = -enemy.speedY;\n}\n};",
    "let catchCoin = function () {\nif (player.isTouching(coin)) {\nplayer.addScore(1);\nGame.score.add(1);\ncoin.getNewPosition();\ncoin.position = coin.getNewPosition();\nplayer.getTouching(coins).getNewPosition();\ncoins.remove(player.getTouching(coins));\nenemy.speedX = enemy.speedX * 1.1;\nenemy.speedY = enemy.speedY * 1.1;\nif (coins.count() < 1) {\nGame.gameOver(\"\");\n}\nif (player.score > 9) {\nGame.gameOver(\"\");\nenemy.speedX = enemy.speedX * 1.1;\nenemy.speedY = enemy.speedY * 1.1;\nspeed = 5;\n}\n}\n};",
    "let touchEnemy = function () {\nif (player.isTouching(enemy)) {\nGame.gameOver(\"\");\nspeed = 0;\n}\n};\nlet touchEnemy = function () {\nif (!player.isBlinking()) {\nif (player.isTouching(enemy)) {\nplayer.loseLife();\nplayer.blink(1000);\nif (player.lives < 1) {\nGame.gameOver(\"\");\n}\n}\n}\n};",
    "let checkWin = function () {\nif (player.score > 9) {\nGame.gameOver(\"\");\n}\n};",
    "let run = function () {\ncatchCoin();\n};",
    "Keyboard.onHold({\nup: function () { player.move(0, -speed); },\nleft: function () {\nplayer.flipX = false;\nplayer.animate(\"\");\nplayer.move(-speed, 0);\nplayer.move(speed, 0);\nplayer.move(0, -speed);\nplayer.move(0, speed);\n},\nenter: function () {\nif (!Game.isGameOver) {\nplayer.move(-speed, 0);\nplayer.move(speed, 0);\nplayer.move(0, -speed);\nplayer.move(0, speed);\n}\nif (Game.isGameOver) {\nGame.restart();\n}\nGame.restart();\n}\n});",
    "Game.createGame();\nlet speed = 4;\nlet player;\nGame.startGame(start);\nGame.onUpdate(run);"
  ].join("\n");
  var CLOSER = { "{": "}", "(": ")", "[": "]" }, OPENER = { "}": "{", ")": "(", "]": "[" };
  // A line as the guides know it: any object is "o", any number 0; a function by what it is for.
  function lineKey(t) {
    t = t.replace(/\s+/g, "").replace(/[;,]+$/, "").replace(/"[^"]*"?|'[^']*'?/g, "\"\"");
    if (!t) return "";
    var f = /^(?:let|const|var)([\w$]+)=function\b/.exec(t);
    if (f) return f[1] === "start" || f[1] === "run" ? f[1] : "fn";
    if (/^[\w$]+\.move=function\b/.test(t)) return "move";
    if (/^[\w$]+:function\b[^{]*\{?$/.test(t)) return "key";
    if (/^[\w$]+:function\b/.test(t)) return "keyline";
    if (/^Keyboard\.\w+\(\{?$/.test(t)) return "keys";
    if (/^loop\(/.test(t) && /function\(\)\{?$/.test(t)) return "loop";
    if (/^[\w$]+=function\b/.test(t)) return "fn";
    if (/^[\w$]+=Draw\./.test(t)) return "draw";
    if (/^[\w$]+\.add\(Draw\./.test(t)) return "add";
    if (/^(?:let|const|var)[\w$]+(?:$|=)/.test(t)) return "let";
    if (/^Game\.(?:startGame|onUpdate|createGame)\b/.test(t)) return "game";
    if (/^[\w$]+\((?:[\w$]*)\)$/.test(t) && !/^(?:if|while|for)\(/.test(t)) return "call";
    t = t.replace(/^([\w$.]+)([-+*\/])=(?!=)/, "$1=$1$2");
    return t.replace(/\{$/, "").replace(/[<>]=?|===?|!==?/g, "~").replace(/(^|[^.\w$])([A-Za-z_$][\w$]*)(?![\w$:(])/g, function (all, before, n) { return before + (/^(?:if|else|Game|Draw|Keyboard|true|false)$/.test(n) ? n : "o"); })
      .replace(/(^|[^\w$])\d[\d.]*/g, "$10").replace(/:\w+$/, "");
  }
  /*  Reads the lines of some code (blank) with what each one is inside of.
      -> { left: brackets that match nothing, items: [{ key, parent, line, indent, outer }], open: [...still open], empty: blocks with nothing inside } */
  function outline(text) {
    var lines = text.split("\n"), stack = [], out = { left: 0, items: [], open: [], empty: 0, crooked: 0 };
    for (var i = 0; i < lines.length; i++) {
      var t = lines[i], body = t.trim(), k = 0, indent = indentOf(t);
      if (!body) continue;
      // what the line closes before saying anything
      var lead = /^[\s})\];,]*/.exec(t)[0].length, first = true;
      for (; k < t.length; k++) {
        var c = t[k];
        if (k === lead || k === 0 && !lead) {
          var rest = t.slice(lead).trim();
          if (rest) {
            var top = stack.filter(function (s) { return s.c === "{"; }).pop() || null, under = stack[stack.length - 1];
            out.items.push({ key: lineKey(rest), parent: top ? top.key : "", line: i, indent: indent, outer: top ? top.indent : -1, inside: under ? under.line + ":" + under.col : "", bare: /^(?:(?:else\s+)?(?:if|while|for)\s*\(.*\)|else|.*\bfunction\s*\([^()]*\))$/.test(rest) });
            if (top) top.filled = true;
          }
        }
        if (CLOSER[c]) stack.push({ c: c, key: lineKey(t.slice(lead, k + 1)), line: i, col: k, indent: indent, kind: /\bif\s*\(|\belse\b/.test(t.slice(lead, k)) });
        else if (OPENER[c]) {
          var at = stack.length - 1;
          while (at >= 0 && stack[at].c !== OPENER[c]) at--;
          if (at < 0) out.left++;
          else {
            out.left += stack.length - 1 - at;
            var o = stack[at]; stack.length = at;
            if (c === "}" && o.line < i) { if (!o.filled) out.empty += o.kind ? 1 : 0.4; if (first && k < lead && o.indent !== indent) out.crooked++; }
          }
          first = false;
        }
      }
    }
    out.left += stack.length;
    out.open = stack;
    return out;
  }
  var HOMES = null;   // what each line of the guides is inside of: { key: { parent: true } }
  function homes() {
    if (!HOMES) { HOMES = {}; outline(GUIDE).items.forEach(function (it) { (HOMES[it.key] = HOMES[it.key] || {})[it.parent] = true; }); }
    return HOMES;
  }
  // How far some code is from what it should be (0: nothing strange).
  function oddness(text) {
    var o = outline(text), H = homes(), n = o.left * 5 + o.empty * 4 + o.crooked * 0.6, indented = o.items.some(function (it) { return it.indent > 0; });
    var tops = 0;
    o.items.forEach(function (it, i) {
      var home = Object.prototype.hasOwnProperty.call(H, it.key) ? H[it.key] : null;
      var aside = it.parent === "" && i && indented && it.indent === 0;           // left outside, on purpose or not: another tip is about it
      if (home && !home[it.parent]) n += aside ? 0.3 : it.parent === "" && i ? 4 : 2.5;
      else if (!home && i && it.parent === "" && !aside && !/^(?:let|game|call|keys)$/.test(it.key)) n += 2;
      if (it.bare) n += 3;
      if (/^if/.test(it.key) && /^(?:run|keys)$/.test(it.parent)) n += 0.5;
      if (it.parent === "" && i && ++tops) n += 0.5;                              // a piece is one thing: nothing after it closes
      if (indented && it.outer >= 0 && it.indent <= it.outer) n += 0.8;
      if (indented && it.parent === "" && it.indent > 0 && i) n += 0.8;
    });
    var last = {};
    o.items.forEach(function (it) {
      var before = last[it.inside];
      if (before) {
        if (indented && before.indent !== it.indent) n += 0.6;                     // side by side, with another indentation
        if (it.key === "if(o.score~0)" && /isTouching/.test(before.key)) n += 0.1;   // the score is checked where it goes up
      }
      last[it.inside] = it;
    });
    return { n: n, left: o.left };
  }

  /*  The pieces of a file: each function, each Keyboard.onHold(...), each line of its own. In this course none of them goes
      inside another, so a bracket that is missing in one is never to be written in the next one.
      -> [{ from, to }] (places in the code) */
  function pieces(code, text) {
    var lines = text.split("\n"), real = code.split("\n"), starts = [], at = 0;
    for (var i = 0; i < lines.length; i++) {
      if (HEADING.test(real[i]) || /^\s*(?:let|const|var)\s+[\w$]+\s*(?:=\s*(?:function\b|\([^)]*\)\s*(?:=>\s*)?\{|newList\b|-?\d|["'])|;|$)/i.test(lines[i]) || /^\s*(?:game\.)?[\w$]+\s*=\s*function\b/.test(lines[i]) || /^\s*function\s+[\w$]+/.test(lines[i]) || /^\s*Keyboard\s*\.\s*on\w+\s*\(/.test(lines[i]) || /^\s*Game\s*\.\s*(?:startGame|onUpdate|createGame)\s*\(/.test(lines[i])) starts.push(at);
      at += lines[i].length + 1;
    }
    if (starts[0] !== 0) starts.unshift(0);
    var out = starts.map(function (s, n) { return { from: s, to: n + 1 < starts.length ? starts[n + 1] : text.length }; });
    function level(p) { return outline(text.slice(p.from, p.to)).left; }
    for (i = 0; i < out.length; i++) {   // one really written inside another: together they match
      if (!level(out[i])) continue;
      for (var j = i + 1; j < Math.min(out.length, i + 5); j++)
        if (!level({ from: out[i].from, to: out[j].to })) { out.splice(i, j - i + 1, { from: out[i].from, to: out[j].to }); break; }
    }
    return out;
  }
  // The bracket that closes what is open here, as it is written: "}", "};", "});", "}," -> { text, open } | null
  function closerFor(text) {
    var open = outline(text).open, o = open[open.length - 1];
    if (!o) return null;
    var head = (text.split("\n")[o.line] || "").slice(0, o.col), before = open[open.length - 2];
    if (o.c === "{" && before && before.c === "(" && before.line === o.line && (/\(\s*$/.test(head) || /\bfunction\s*\([^()]*\)\s*$/.test(head))) return { text: "});", open: o, both: true };
    if (o.c === "{" && /^\s*[\w$]+\s*:\s*function\b/.test(head)) return { text: "},", open: o };
    if (o.c === "{" && /=\s*function\s*\([^()]*\)\s*$/.test(head)) return { text: "};", open: o };
    return { text: CLOSER[o.c], open: o };
  }
  // Every small change worth trying on a piece: [{ from, to, text, kind, line, ... }]
  function changesFor(text) {
    var out = [], lines = text.split("\n"), at = 0;
    function add(from, to, piece, kind, line, more) { var c = { from: from, to: to, text: piece, kind: kind, line: line, cost: 1 }; for (var k in more) c[k] = more[k]; out.push(c); }
    for (var i = 0; i < lines.length; i++) {
      var t = lines[i], body = t.trim(), end = at + t.replace(/\s+$/, "").length, m;
      if (body) {
        var ins = closerFor(text.slice(0, end));
        // a line to close what is open, after this one
        if (ins && i < lines.length) {
          var pad = new Array(ins.open.indent + 1).join(" "), next = "";
          for (var j = i + 1; j < lines.length && !next; j++) next = lines[j].trim();
          if (ins.text !== "}," || /^[\w$]+\s*:/.test(next)) add(end, end, "\n" + pad + ins.text, "close", i, { open: ins.open, closer: ins.text });
          else add(end, end, "\n" + pad + "}", "close", i, { open: ins.open, closer: "}" });
        }
        // left: function () { ... }   outside: the line that opens the keys was left behind
        if (/^[\w$]+\s*:\s*function\b/.test(body) && !outline(text.slice(0, at)).open.length) add(at, at, t.slice(0, t.search(/\S/)).slice(2) + "Keyboard.onHold({\n", "openKeys", i, {});
        var only = /^[})\];,\s]+$/.test(t);
        if (only) {
          if (lines[i + 1] !== t) add(at, at + t.length + (i + 1 < lines.length ? 1 : 0), "", "drop", i, { was: body });   // (the same twice: the second one)
          ["}", "};", "});", "},"].forEach(function (w) { if (w.replace(/[;,]/g, "") !== body.replace(/[;,]/g, "")) add(at + t.search(/\S/), end, w, "swap", i, { was: body, put: w, cost: 1.3 }); });
        } else {
          // if (...)      else      let x = function ()      Keyboard.onHold(       without the {, or with another one in its place
          if ((m = /(?:\b(?:if|while|for)\s*\(.*\)|\belse|\bfunction\s*\([^()]*\)|\bKeyboard\s*\.\s*on\w+\s*\()\s*([}\](\[)])?$/.exec(t.replace(/\s+$/, ""))) ) {
            if (m[1]) add(at + t.lastIndexOf(m[1]), at + t.lastIndexOf(m[1]) + 1, "{", "swap", i, { was: m[1], put: "{", head: true });
            if (!m[1] || m[1] === ")") add(end, end, (/\($/.test(body) ? "{" : " {"), "openBlock", i, {});
          }
          else if (/\(\s*$/.test(t) && /^\s*[\w$]+\s*:/.test(lines[i + 1] || "")) add(end, end, "{", "openBlock", i, {});
          var count = function (re) { return (t.match(re) || []).length; };
          var braceEnd = /\{\s*$/.test(t), a = count(/\(/g) - count(/\)/g), b = count(/\{/g) - count(/\}/g), k;
          // a ( without its ), on this line
          if (a > 0 || a === 0 && /\)\s*\)\s*\{\s*$/.test(t)) {
            if (braceEnd && a > 0) { k = t.replace(/\s*\{\s*$/, "").length; add(at + k, at + k, ")", "paren", i, {}); }
            k = t.replace(/\s*[;,]?\s*$/, "").length;
            if (!braceEnd && a > 0) add(at + k, at + k, ")", "paren", i, {});
            if (!braceEnd && a > 0 && b > 0) add(at + k, at + k, " })", "paren", i, { put: "})" });
            var close = /\}\s*[;,]?\s*$/.exec(t);   // { player.move(0, speed; }
            if (close && a > 0) { k = t.slice(0, close.index).replace(/\s*;?\s*$/, "").length; add(at + k, at + k, ")", "paren", i, {}); }
          }
          if (b > 0 && !braceEnd && /\)/.test(t)) { k = t.replace(/\s*\)?\s*[;,]?\s*$/, "").length; add(at + k, at + k, " }", "brace", i, {}); }
          if (b > 0 && !braceEnd) { k = t.replace(/\s*,?\s*$/, "").length; add(at + k, at + k, " }", "brace", i, {}); }
          if (b > 0 && braceEnd && !/(?:\)|\belse|[(:=,\[])\s*\{\s*$/.test(t)) { k = t.lastIndexOf("{"); add(at + k, at + k + 1, "", "char", i, { was: "{" }); }
          if (a < 0 || b < 0 || a > 0)   // one too many, on this line
            for (k = 0; k < t.length; k++) if (a < 0 && t[k] === ")" || b < 0 && t[k] === "}" && t.slice(0, k).trim() || a > 0 && t[k] === "(" && /[\s(]/.test(t[k + 1] || " ")) add(at + k, at + k + 1, "", "char", i, { was: t[k], cost: 1.1 });
          if (a < 0 && (m = /\bif\s*([^(\s].*)$/.exec(t)) && !/\bif\s*\(/.test(t)) add(at + m.index + m[0].length - m[1].length, at + m.index + m[0].length - m[1].length, "(", "paren", i, { put: "(" });
          if (/\}\s*\}\s*;?$/.test(t) && b === 0) { k = t.lastIndexOf("}"); add(at + k, at + k + 1, "", "char", i, { was: "}", cost: 1.3 }); }
          if ((m = /^(\s*)(\})(\s*\S)/.exec(t)) && !/^\s*\}\s*(?:else|\)|,|;)/.test(t)) add(at + m[1].length, at + m[1].length + 1, "", "char", i, { was: "}", cost: 1.1 });
        }
      }
      at += t.length + 1;
    }
    return out;
  }
  // Some changes, one after the other, as places in the first text.
  function carried(list, change) {
    var from = change.from, to = change.to;
    for (var i = list.length - 1; i >= 0; i--) {
      var d = list[i], size = d.text.length - (d.to - d.from);
      if (from >= d.from + d.text.length && !(d.text.length && from === d.from)) { from -= size; to -= size; }
      else if (from > d.from || to > d.from && d.text.length) return null;   // on top of another change
    }
    var out = {}; for (var k in change) out[k] = change[k];
    out.place = { from: from, to: to }; return out;
  }
  /*  The changes that make a piece right: the fewest, and the ones that leave each line where the guides have it.
      -> { list: [change with .place], text } | null */
  var STEP = 2;   // a second change has to be worth it
  function bestRepair(text) {
    var start = { text: text, list: [], cost: 0 }, beam = [start], seen = {}, done = [], best = Infinity;
    seen[text] = true;
    for (var step = 0; step < 4 && beam.length; step++) {
      var next = [];
      beam.forEach(function (s) {
        changesFor(s.text).forEach(function (c) {
          var t = s.text.slice(0, c.from) + c.text + s.text.slice(c.to);
          if (seen[t]) return;
          seen[t] = true;
          var moved = carried(s.list, c);
          if (!moved) return;
          var o = oddness(t), cost = s.cost + c.cost + (step ? STEP : 0), state = { text: t, list: s.list.concat(moved), cost: cost, score: cost + o.n };
          if (!o.left) done.push(state);
          next.push(state);
        });
      });
      next.sort(function (a, b) { return a.score - b.score; });
      done.sort(function (a, b) { return a.score - b.score || a.list.length - b.list.length; });
      for (var i = 0; i < Math.min(done.length, 25); i++) if (!done[i].checked) { done[i].checked = true; done[i].reads = !syntaxError(done[i].text); if (done[i].reads) best = Math.min(best, done[i].score); }
      beam = next.filter(function (s) { return s.score < best; }).slice(0, 10);
    }
    return done.filter(function (s) { return s.reads; })[0] || done[0] || null;
  }
  var LAST = { code: null, found: null };
  /*  The first piece with brackets that don't match, and how to make it right.
      -> { from, edits, list: [{ kind, line, ... }], lines: first line of the piece } | null */
  function repair(code) {
    if (LAST.code === code) return LAST.found;
    var text = blank(code), found = null;
    if (outline(text).left || brackets(code)) pieces(code, text).some(function (p, n, all) {
      var part = text.slice(p.from, p.to);
      if (!brackets(part)) return false;
      var r = bestRepair(part), base = text.slice(0, p.from).split("\n").length;
      // a function inside another, with a bracket missing: the two together may say it better
      var near = all.slice(n + 1, n + 4), bad = near.map(function (q) { return !!brackets(text.slice(q.from, q.to)); }), last = bad.lastIndexOf(true);
      if (last >= 0) {
        var alone = r ? r.score : 99, joined = text.slice(p.from, near[last].to), both;
        near.forEach(function (q, k) { if (bad[k]) { var x = bestRepair(text.slice(q.from, q.to)); alone += x ? x.score : 99; } });
        if (joined.length < 4000 && (both = bestRepair(joined)) && both.reads && both.score + 1 < alone) { r = both; part = joined; p = { from: p.from, to: near[last].to }; }
      }
      // ... or a function that opens without its "{" before this one
      for (var before = n - 1; before >= Math.max(0, n - 4); before--) {
        var piece = text.slice(all[before].from, all[before].to);
        if (!outline(piece).items.some(function (it) { return it.bare; })) continue;
        var whole = text.slice(all[before].from, p.to), w = whole.length < 4000 ? bestRepair(whole) : null;
        if (w && w.reads && w.score < (r ? r.score : 99) + oddness(piece).n) { r = w; part = whole; p = { from: all[before].from, to: p.to }; base = text.slice(0, p.from).split("\n").length; }
        break;
      }
      if (!r) return false;
      // (a line added and another in the first text: the lines of each change are the ones of the code as it is)
      found = { from: p.from, to: p.to, text: part, base: base, list: r.list.map(function (c) {
        var o = {}; for (var k in c) o[k] = c[k];
        o.from = p.from + c.place.from; o.to = p.from + c.place.to;
        o.line = text.slice(0, o.from).split("\n").length;
        return o;
      }) };
      found.edits = found.list.map(function (c) { return { from: c.from, to: c.to, text: c.text }; });
      return true;
    });
    LAST = { code: code, found: found };
    return found;
  }
  // A block by its name: "a função `catchCoin`", "o `if (player.isTouching(coin))`"...
  function blockName(src) {
    var t = src.trim().replace(/\s*[{(\[}\]]\s*$/, "").trim(), m;
    if ((m = /^(?:let|const|var)\s+([\w$]+)\s*=\s*function\b/.exec(t)) || (m = /^([\w$]+(?:\.[\w$]+)?)\s*=\s*function\b/.exec(t))) return { a: "a", name: "função `" + m[1] + "`" };
    if ((m = /^([\w$]+)\s*:\s*function\b/.exec(t))) return { a: "a", name: "função da tecla `" + m[1] + "`" };
    if ((m = /^\}?\s*(else\s+if|if|while|for)\s*\(/.exec(t))) return { a: "o", name: "`" + t.replace(/^\}\s*/, "") + "`" };
    if (/^\}?\s*else\b/.test(t)) return { a: "o", name: "`else`" };
    if ((m = /^([\w$.]+)\s*\(/.exec(t))) return { a: "o", name: "`" + m[1] + "(...)`" };
    return { a: "o", name: "bloco `" + t.slice(0, 40) + "`" };
  }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  // What is wrong and what to do, for what repair() found.
  function repairHint(code, r) {
    var lines = code.split("\n"), c = r.list[0], src = lines[c.line - 1] || "", why, todo = [];
    function headOf(change) {   // the line of the block a change is about
      var t = blank(code).slice(r.from, change.from), o = closerFor(t);
      return o ? r.base + o.open.line : change.line;
    }
    if (c.kind === "close") {
      var h = headOf(c), n = blockName(lines[h - 1] || "");
      why = cap(n.a) + " " + n.name + " da linha " + h + " abre com `{`, mas nunca fecha.";
    } else if (c.kind === "drop") {
      why = "Na linha " + c.line + " há um `" + c.was + "` a mais: não fecha nada.";
    } else if (c.kind === "openKeys") {
      why = "As teclas vão dentro de um `Keyboard.onHold({ ... });`, e aqui falta a linha que o abre.";
    } else if (c.kind === "openBlock") {
      var b = blockName(src);
      why = cap(b.a) + " " + b.name + " da linha " + c.line + " precisa de uma chaveta `{` para abrir o bloco.";
    } else if (c.kind === "swap" && c.head) {
      var s = blockName(src);
      why = cap(s.a) + " " + s.name + " da linha " + c.line + " abre com uma chaveta `{`, não com `" + c.was + "`.";
    } else if (c.kind === "swap") {
      var hs = headOf(c), ns = blockName(lines[hs - 1] || "");
      why = cap(ns.a) + " " + ns.name + " da linha " + hs + " fecha com `" + c.put + "`, não com `" + c.was + "`.";
    } else if (c.kind === "paren") why = "Na linha " + c.line + " falta um `" + (c.put || ")") + "`" + (/^\s*\{/.test(code.slice(c.to)) ? " antes da `{`" : "") + ": cada `(` precisa do seu `)`.";
    else if (c.kind === "brace") why = "Na linha " + c.line + " abres uma `{` que não fecha.";
    else why = "Na linha " + c.line + " há um `" + c.was + "` a mais.";
    r.list.forEach(function (c) {
      var t = (lines[c.line - 1] || "");
      if (c.kind === "close") todo.push("escreve `" + c.closer + "` por baixo da linha " + c.line);
      else if (c.kind === "drop") todo.push("apaga o `" + c.was + "` da linha " + c.line);
      else if (c.kind === "openKeys") todo.push("escreve `Keyboard.onHold({` por cima da linha " + c.line);
      else if (c.kind === "openBlock") todo.push("escreve `{` no fim da linha " + c.line);
      else if (c.kind === "swap") todo.push("troca o `" + c.was + "` da linha " + c.line + " por `" + c.put + "`");
      else if (c.kind === "char") todo.push("apaga esse `" + c.was + "`" + (r.list.length > 1 ? " da linha " + c.line : ""));
      else {
        var from = code.lastIndexOf("\n", c.from - 1) + 1;
        todo.push("a linha " + c.line + " fica assim: `" + (code.slice(from, c.from) + c.text + t.slice(c.from - from)).trim() + "`");
      }
    });
    return why + "\n→ " + cap(todo.join(", e ")) + (/`$/.test(todo[todo.length - 1]) && /fica assim/.test(todo[todo.length - 1]) ? "" : ".");
  }
  // Brackets that don't match, and no way to tell which: the function to look at.
  function tangledHint(code) {
    var text = blank(code), p = pieces(code, text).filter(function (p) { return brackets(text.slice(p.from, p.to)); })[0] || { from: 0, to: code.length };
    var skip = /^\s*/.exec(text.slice(p.from, p.to))[0].length, a = text.slice(0, p.from + skip).split("\n").length, b = text.slice(0, p.to).replace(/\s+$/, "").split("\n").length;
    return "Entre as linhas " + a + " e " + b + " há chavetas ou parênteses trocados: cada `{` precisa do seu `}`, e cada `(` do seu `)`.\n→ Compara estas linhas com as do guia.";
  }
  // Where to point, for the editor (see marks()).
  function repairMarks(code, r) {
    function one(c) {
      var lines = code.split("\n"), from = code.lastIndexOf("\n", c.from - 1) + 1, col = c.from - from + 1;
      if (c.kind === "close") {
        var below = lines[c.line], pad = /^\n( *)/.exec(c.text)[1];
        if (below === undefined) return { line: c.line, ghost: " " + c.closer, ghostCol: col };
        return below.trim() ? { line: c.line + 1, ghost: c.closer, ghostBefore: true } : { line: c.line + 1, ghost: pad + c.closer };
      }
      if (c.kind === "drop") { var t = lines[c.line - 1], a = t.search(/\S/) + 1; return { line: c.line, col: a, endCol: a + t.trim().length, swap: true }; }
      if (c.kind === "swap") return { line: c.line, col: col, endCol: col + c.to - c.from, swap: true, ghost: c.put, ghostCol: col };
      if (c.kind === "char") return { line: c.line, col: col, endCol: col + 1, swap: true };
      if (c.kind === "openKeys") return { line: c.line, ghost: "Keyboard.onHold({", ghostBefore: true };
      return { line: c.line, ghost: c.text, ghostCol: col };
    }
    var all = r.list.map(one);
    var first = r.list[0], o = first.kind === "close" ? closerFor(blank(code).slice(r.from, first.from)) : null;
    return { fix: all[0], open: o ? { line: r.base + o.open.line, col: o.open.col + 1 } : null, more: all.slice(1) };
  }

  // catchCoin2, when there is a catchCoin: another one, not a mistake.
  function numbered(a, b) { return a !== b && a.replace(/\d+$/, "") === b.replace(/\d+$/, ""); }
  // Edit distance, to suggest "enemy" for "enmy" or "Draw" for "draw".
  function distance(a, b) {
    var row = [], i, j;
    for (j = 0; j <= b.length; j++) row[j] = j;
    for (i = 1; i <= a.length; i++) {
      var prev = row[0];
      row[0] = i;
      for (j = 1; j <= b.length; j++) {
        var keep = row[j];
        row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
        prev = keep;
      }
    }
    return row[b.length];
  }

  function closest(word, names) {
    var best = "", bestD = 99, lower = word.toLowerCase();
    names.forEach(function (n) {
      if (n === word || numbered(n, word)) return;
      var d = n.toLowerCase() === lower ? 0 : distance(word, n);
      if (d < bestD) { best = n; bestD = d; }
    });
    var limit = word.length <= 3 ? 1 : 2;
    return bestD <= limit ? best : "";
  }

  // The names the code creates or uses: player, enemy, start, speed...
  function namesIn(code) {
    var seen = {}, out = [];
    (blank(code).match(/[A-Za-z_$][\w$]*/g) || []).forEach(function (w) {
      if (!seen[w] && !isKeyword(w)) { seen[w] = true; out.push(w); }
    });
    return out;
  }

  function lineOf(code, line) {
    return line ? (blank(code).split("\n")[line - 1] || "") : "";
  }

  // ---- The sections of the student's file: "/*  -----  YOUR FUNCTIONS  -----  */" ----
  var SECTIONS = { functions: /\b(?:YOUR|DECLARE) FUNCTIONS\b/, variables: /\bDECLARE VARIABLES\b/ };
  // A section's heading: /* ---- NAME ---- */, or the comment style // NAME ----  (and the group line //  ===== WRITE RECIPES).
  var HEADING = /^\s*(?:\/\*\s*-{5,}|\/\/\s+(?:=+\s+[A-Z][A-Z ]*|[A-Z][A-Z ]+\s+-{5,})\s*$)/;
  function sectionOf(code, which) {   // -> { line, title } | null
    var lines = code.split("\n");
    for (var i = 0; i < lines.length; i++) {
      var m = HEADING.test(lines[i]) && SECTIONS[which].exec(lines[i]);
      if (m) return { line: i + 1, title: m[0] };
    }
    return null;
  }
  // "na secção `YOUR FUNCTIONS` (linha 55)", or what to say in a file without the sections.
  function inSection(code, which, otherwise) {
    var s = sectionOf(code, which);
    return s ? "na secção `" + s.title + "` (linha " + s.line + ")" : otherwise;
  }

  // Which function of the guide a line of game rules belongs in, from what it does (null: none of them).
  // -> { fn: "catchCoin", anchor: "catchCoin" } (anchor: in DOCS, the step that creates that function)
  function ruleFor(src) {
    if (/isTouching\s*\(\s*enem|gameOver\s*\(|loseLife\s*\(/.test(src)) return { fn: "touchEnemy", anchor: "touchEnemy" };
    if (/isTouching\s*\(\s*coin|getNewPosition\s*\(|addScore\s*\(/.test(src)) return { fn: "catchCoin", anchor: "catchCoin" };
    if (/isOnWall[XY]?\s*\(|speed[XY]\s*=\s*-/.test(src)) return { fn: "bounceEnemy", anchor: "bounceEnemy" };
    return null;
  }

  // The step of the guide that creates a function, from its name (touchenemy -> touchEnemy).
  function ruleOfName(name) {
    return ["catchCoin", "bounceEnemy", "touchEnemy"].filter(function (n) { return n.toLowerCase() === name.toLowerCase(); })[0] || "";
  }

  // The same, whatever its name is (catchMoedas, bounceEnemy2...). An anchor of DOCS.
  function stepOf(name) {
    if (/coin|moeda/i.test(name)) return "catchCoin";
    if (/bounce|wall|parede/i.test(name)) return "bounceEnemy";
    if (/enemy|inimigo/i.test(name)) return "touchEnemy";
    return "regras";
  }

  // The quote of a line that is never closed: { at, quote } | null
  function openQuote(src) {
    var quote = "", at = -1;
    for (var k = 0; k < src.length; k++) {
      if (quote) { if (src[k] === quote) quote = ""; }
      else if (/["']/.test(src[k])) { quote = src[k]; at = k; }
      else if (src.substr(k, 2) === "//") break;
    }
    return quote ? { at: at, quote: quote } : null;
  }
  // For a string that is not closed, the browser sometimes gives the line after it.
  function quoteLine(message, code, line) {
    var lines = code.split("\n");
    return /Invalid or unexpected token|unterminated string/i.test(message) && line > 1 && !openQuote(lines[line - 1] || "") && openQuote(lines[line - 2]) ? line - 1 : line;
  }

  // The change that goes with a hint (the last one that explain gave): [{ from, to, text }], or [] when it is the student who decides.
  var hintChange = [];
  function withChange(hint, make) {
    try { hintChange = make() || []; } catch (e) { hintChange = []; }
    return hint;
  }

  // up: function () { ... }, outside of a Keyboard.onHold({ ... }): to the one there is, or to a new one. -> { hint, edits } | null
  function looseKeys(code, T, line) {
    var from = T.lineFrom(line), re = /^\s*([\w$]+)\s*:\s*function\b/, text = T.text, names = [], pieces = [], at, end;
    from += /^[ \t]*/.exec(text.slice(from))[0].length;
    if (!re.test(text.slice(from)) || brackets(code)) return null;
    var open = T.opener(from);
    if (open >= 0 && /[(=,:\[]\s*$/.test(text.slice(0, open))) return null;   // inside an object: something else is wrong
    for (at = from; re.test(text.slice(at)); ) {
      end = T.close(text.indexOf("{", at)) + 1;   // (the last one has nothing after it)
      if (end <= 0) return null;
      var name = re.exec(text.slice(at));
      at += name[0].search(/\S/);
      names.push(name[1]); pieces.push(code.slice(at, end));
      var next = /^\s*,?\s*/.exec(text.slice(end))[0];
      if (next.indexOf(",") >= 0) end += next.indexOf(",") + 1;
      at += next.length + end - at - (next.indexOf(",") >= 0 ? next.indexOf(",") + 1 : 0);
    }
    var board = /\bKeyboard\s*\.\s*onHold\s*\(\s*\{/.exec(text), list = names.slice(0, 4).map(function (n) { return "`" + n + "`"; }).join(", ") + (names.length > 4 ? "..." : "");
    var said = (names.length > 1 ? "As teclas " : "A tecla ") + list + (names.length > 1 ? " estão" : " está") + " fora do `Keyboard.onHold({ ... });`.", was = T.indent(from);
    if (!board) return { hint: said + "\n→ Põe à volta " + (names.length > 1 ? "delas" : "dela") + ": `Keyboard.onHold({ ... });`", edits: [{ from: from, to: end, text: "Keyboard.onHold({\n" + pieces.map(function (p) { return T.shifted(p, was, was + "  "); }).join(",\n") + "\n" + was + "});" }] };
    var bOpen = board.index + board[0].length - 1, inside = text.slice(bOpen, T.close(bOpen)), where = text.slice(0, bOpen).split("\n").length;
    var more = pieces.filter(function (p, n) { return !new RegExp("[{,]\\s*" + T.esc(names[n]) + "\\s*:").test(inside); });
    if (!more.length) return { hint: said + "\n→ Apaga estas linhas: o da linha " + where + " já tem " + (names.length > 1 ? "essas teclas." : "essa tecla."), edits: T.cut(from, end) };
    return { hint: said + "\n→ Passa-" + (names.length > 1 ? "as" : "a") + " para dentro do que está na linha " + where + ".", edits: T.all(T.cut(from, end), T.addKey(more.map(function (p) { return T.shifted(p, was, ""); }).join(",\n"))) };
  }

  // ---- Syntax errors: the code doesn't even start ----
  /*  Two ways to read one: the words of the line (wording), and the brackets of the function it is in (repair).
      With brackets that don't match, the one that gives code that can be read wins: the browser often complains
      far from the mistake, and the words of that line are fine. */
  function syntax(message, code, line) {
    var hint = wording(message, code, line), change = hintChange, r = brackets(code) && repair(code);
    if (!r) return hint;
    if (change === r.edits) return repairHint(code, r);
    if (/Invalid or unexpected token|unterminated string/i.test(message) && openQuote(code.split("\n")[line - 1] || "")) return hint;   // a text left open hides what is after it
    var now = syntaxError(code), after = change.length ? syntaxError(applied(code, change)) : now;
    if (!after || after !== now && syntaxError(applied(code, r.edits))) return hint;
    hintChange = r.edits;
    return repairHint(code, r);
  }
  // The repair that explain() has just chosen for this code, if it was one.
  function repaired(code) { return LAST.code === code && LAST.found && hintChange === LAST.found.edits ? LAST.found : null; }
  function wording(message, code, line) {
    var src = lineOf(code, line), own = code.split("\n")[line - 1] || "", s, T = tools(code);
    // what to write on this line instead of what is there
    function here(re, to) { return function () { return T.onLine(line, re, to); }; }
    function at(col) { return T.lineFrom(line) + col; }

    // Curly quotes copied from a document.
    if (/[“”‘’]/.test(src)) return withChange("Esta linha tem aspas curvas (“ ” ou ‘ ’), que vêm de copiar texto de outro sítio.\n→ Troca-as por aspas normais: `\"`", function () { return T.onLine(line, /[“”]/g, "\"") || T.onLine(line, /[‘’]/g, "'"); });

    // et catchCoin = function () {   f (player.isTouching(coin)) {     the first letter was left behind
    if ((s = /^\s*([a-z]{1,4})\s+[\w$]+\s*(?:=(?!=)|;|$)/i.exec(src)) && !isKeyword(s[1]) && /^(?:et|lt|le|t|lett|leet|elt|lte)$/i.test(s[1]))
      return withChange("Não existe `" + s[1] + "`: para criar uma variável ou uma função, escreve-se `let`.\n→ Escreve `let`.", here(/[a-z]+/i, "let"));
    if ((s = /^\s*(f|fi|i|iff)\s*\(.*\)\s*\{\s*$/.exec(src)))
      return withChange("Não existe `" + s[1] + "`: para perguntar, escreve-se `if`.\n→ Escreve `if`.", here(/[a-z]+/, "if"));

    // let catchCoin = funcion () {
    if ((s = /(?:=|:)\s*([A-Za-z]{5,})\s*\([^()]*\)\s*\{\s*$/.exec(src)) && s[1] !== "function" && closest(s[1], ["function"]))
      return withChange("Não existe `" + s[1] + "`: é um erro de escrita.\n→ Escreve `function`.", function () { return T.put(at(s.index + s[0].indexOf(s[1])), s[1].length, "function"); });
    // Words with a capital: Let, If, Function.
    if ((s = /(^|[^.\w$])(Let|LET|If|IF|Else|Function|Return)\b(?=\s)/.exec(src)))
      return withChange("`" + s[2] + "` escreve-se com letra pequena (maiúsculas e minúsculas contam).\n→ Escreve `" + s[2].toLowerCase() + "`.", function () { return T.put(at(s.index + s[1].length), s[2].length, s[2].toLowerCase()); });
    // let catchCoin = () {   let catchCoin function () {   let catchCoin = function {   function catchCoin {
    if ((s = /\blet\s+([A-Za-z_$][\w$]*)\s*(=?)\s*(function)?\s*(\([^()]*\))?\s*\{\s*$/.exec(src)) && (s[3] || s[4]) && !(s[2] && s[3] && s[4]))
      return withChange((!s[2] ? "Falta o `=` antes de `function`." : !s[3] ? "Falta a palavra `function`." : "Faltam os `( )` depois de `function`.") + "\n→ Escreve `let " + s[1] + " = function () {`", function () { return T.put(at(s.index), s[0].length, "let " + s[1] + " = function " + (s[4] || "()") + " {"); });
    if ((s = /^\s*function\s+([A-Za-z_$][\w$]*)\s*\{/.exec(src)))
      return withChange("Faltam os `( )` depois do nome da função.\n→ Escreve `let " + s[1] + " = function () {`", here(/function\s+([\w$]+)\s*\{/, "let $1 = function () {"));
    // { position = "center" }
    if (/Invalid shorthand property initializer/i.test(message)) {
      var eqKey = (/[{,]\s*([A-Za-z_$][\w$]*)\s*=(?!=)/.exec(src) || /^\s*([A-Za-z_$][\w$]*)\s*=(?!=)/.exec(src) || [])[1] || "color";
      return withChange("Dentro de `{ }` de um objeto usa-se `:` em vez de `=`.\n→ Escreve `" + eqKey + ":`", function () {
        var open = T.opener(at(src.indexOf(eqKey, src.search(new RegExp("\\b" + T.esc(eqKey) + "\\s*=")))) + 1), end = T.close(open), re = /([{,]\s*[A-Za-z_$][\w$]*\s*)=(?!=)/g, e, changes = [];
        re.lastIndex = open;
        while ((e = re.exec(T.text)) && e.index < end) changes = changes.concat(T.put(e.index + e[1].replace(/\s+$/, "").length, e[1].length - e[1].replace(/\s+$/, "").length + 1, ":"));
        return changes;
      });
    }
    // Game.gameOver(GAME OVER), Draw.image(img/sprites/...): a text without quotes.
    if ((s = /\b(gameOver|showMessage|text)\s*\(\s*([A-Za-zÀ-ú][^"'`(){}]*?)\s*\)/.exec(own)) && /\s/.test(s[2]))
      return withChange("Um texto vai sempre entre aspas.\n→ Escreve `" + s[1] + "(\"" + s[2] + "\")`", function () { return T.put(at(s.index), s[0].length, s[1] + "(\"" + s[2] + "\")"); });
    if ((s = /\bimage\s*\(\s*([\w.\/-]+\.(?:png|jpe?g|gif))/i.exec(own)))
      return withChange("O caminho da imagem vai entre aspas.\n→ Escreve `Draw.image(\"" + s[1] + "\")`", here(/(\bimage\s*\(\s*)([\w.\/-]+\.(?:png|jpe?g|gif))/i, "$1\"$2\""));
    if ((s = /\bimage\s*\(\s*(?:["'](?=[^"']*$)|(?=[^"']*\.(?:png|jpe?g|gif)["']))/i.exec(own)))
      return withChange("O caminho da imagem só tem aspas de um lado.\n→ Precisa delas no início e no fim: `\"sprites/characters/pacman/pacman.png\"`", here(/(\bimage\s*\(\s*)["']?([\w.\/ -]+\.(?:png|jpe?g|gif))["']?/i, "$1\"$2\""));
    // player.!isBlinking()
    if ((s = /([A-Za-z_$][\w$]*)\s*\.\s*!\s*([A-Za-z_$][\w$]*)/.exec(src)))
      return withChange("O `!` (não) vai antes de tudo, não no meio.\n→ Escreve `!" + s[1] + "." + s[2] + "()`", here(/([A-Za-z_$][\w$]*)\s*\.\s*!\s*([A-Za-z_$][\w$]*)/, "!$1.$2"));
    // enemy.speedX x 1.1
    if ((s = /([\w$.]+)\s+[xX]\s+(\d[\d.]*)/.exec(src)))
      return withChange("Para multiplicar usa-se o `*`, não a letra `x`.\n→ Escreve `" + s[1] + " * " + s[2] + "`", here(/([\w$.]+)\s+[xX]\s+(\d[\d.]*)/, "$1 * $2"));
    // loop(5 function () {
    if ((s = /\bloop\s*\(\s*([\w$]+)\s+function\b/.exec(src)))
      return withChange("Falta a vírgula entre o número e a `function`.\n→ Escreve `loop(" + s[1] + ", function () {`", here(/(\bloop\s*\(\s*[\w$]+)\s+function\b/, "$1, function"));
    // let coins = newList();   / a list
    if ((s = /[;{}]\s*\/(?![\/*])\s*\S/.exec(src)))
      return withChange("Um comentário começa com duas barras.\n→ Escreve `//` em vez de `/`.", function () { return T.put(at(s.index + s[0].indexOf("/")), 1, "//"); });
    // Draw.square(position: "center")
    if ((s = /\bDraw\s*\.\s*([\w$]+)\s*\(([^(){}]*?,)?\s*([A-Za-z_$][\w$]*)\s*:/.exec(src)))
      return withChange("As opções vão entre chavetas `{ }`.\n→ Escreve `Draw." + s[1] + "(" + (s[2] ? "..., " : "") + "{ " + s[3] + ": ... })`", function () {
        var open = at(s.index + s[0].indexOf("(")), end = T.close(open), from = at(s.index + s[0].length) - 1;
        while (T.text[from - 1] && /[\w$\s]/.test(T.text[from - 1])) from--;
        while (/\s/.test(T.text[from])) from++;
        return end > 0 && T.put(from, 0, "{ ").concat(T.put(end, 0, " }"));
      });
    // Between keys: "};" or "}" where "}," goes.
    if (/^\s*[A-Za-z_$][\w$]*\s*:\s*function\b.*\}\s*;\s*$/.test(src))
      return withChange("Entre as teclas vai uma vírgula, não um `;`.\n→ No fim da linha " + line + ", troca o `;` por `,`", function () { return T.put(at(src.lastIndexOf(";")), 1, ","); });
    if (/^\s*[A-Za-z_$][\w$]*\s*:\s*function\b/.test(src) && line > 1 && T.opener(at(0)) >= 0) {
      var up = blank(code).split("\n"), q = line - 2;
      while (q > 0 && !up[q].trim()) q--;
      if (/\}\s*;\s*$/.test(up[q])) return withChange("Entre as teclas vai uma vírgula, não um `;`.\n→ Na linha " + (q + 1) + ", troca o `;` por `,`", function () { return T.put(T.lineFrom(q + 1) + up[q].lastIndexOf(";"), 1, ","); });
    }
    var keys = looseKeys(code, T, line);
    if (keys) return withChange(keys.hint, function () { return keys.edits; });

    // "{ color: "red" size: 40 }": a property without a comma before it.
    var comma = /([\w$"'`)\]}])\s+([A-Za-z_$][\w$]*)\s*:/.exec(src);
    if (comma && !isKeyword(comma[2]) && /[{,]\s*[A-Za-z_$][\w$]*\s*:/.test(src.slice(0, comma.index + 1)))
      return withChange("Num objeto, as propriedades separam-se com vírgulas: `{ color: \"red\", size: 40 }`.\n→ Escreve uma `,` antes de `" + comma[2] + "`.", function () { return T.put(at(comma.index + 1), 0, ","); });

    // "player x" instead of "player.x": two names in a row, with only a space between them.
    var two = /([A-Za-z_$][\w$]*)\s+([A-Za-z_$][\w$]*)/g, m;
    while ((m = two.exec(src))) {
      var before = src.slice(0, m.index);
      if (/[.\w$]$/.test(before)) { two.lastIndex = m.index + 1; continue; }   // middle of a name
      if (isKeyword(m[1]) || isKeyword(m[2])) { two.lastIndex = m.index + m[1].length; continue; }
      if (/\.\s*$/.test(before)) { two.lastIndex = m.index + m[1].length; continue; }
      return withChange("Escreveste `" + m[1] + " " + m[2] + "`, com um espaço. (Se eram duas coisas diferentes, falta alguma coisa entre elas: `,` `=` `+`...)\n→ Para chegar a uma propriedade ou função de um objeto, usa um ponto sem espaços: `" +
             m[1] + "." + m[2] + "`", (function (a, b, index, length) {
        return function () {   // (only for what an object really has: player x, coin getNewPosition)
          if (METHODS.indexOf(b) < 0 && PROPERTIES.indexOf(b) < 0 && (OWNED[a] || []).indexOf(b) < 0) return null;
          return T.put(at(index), length, a + "." + b);
        };
      })(m[1], m[2], m.index, m[0].length));
    }
    // "player. x" or "player .x" works, but "player . x" is still unusual: no hint needed.

    // "let speed 4": a variable without "=".
    var let = /\b(let|const|var)\s+([A-Za-z_$][\w$]*)\s+[^=\s;,]/.exec(src);
    if (let) return withChange("Para guardar um valor numa variável falta o `=`.\n→ Escreve `" + let[1] + " " + let[2] + " = ...`", function () { return T.put(at(let.index + let[0].length - 1), 0, "= "); });

    // "if (a = = b)", "x + = 1", "=>" by mistake...
    if (/=\s+=|[+\-*\/]\s+=/.test(src)) return withChange("Há um sinal partido por um espaço (`= =` ou `+ =`).\n→ Escreve-o junto: `===` para comparar, `+=` para somar.", here(/=\s*=?\s+=(\s*=)?|([+\-*\/])\s+=/, function (all, more, sign) { return sign ? sign + "=" : "==="; }));
    if (/\bfunction\s*\(\s*\)\s*\(/.test(src)) return withChange("Depois de `function ()` vem um bloco com chavetas.\n→ Escreve `function () { ... }`", here(/(\bfunction\s*\(\s*\)\s*)\(/, "$1{"));
    if (/\bif\s*[^(\s]/.test(src) && !/\bif\s*\(/.test(src)) {
      var cond = (/\bif\s+(.*?)\s*\{?\s*$/.exec(src) || [])[1];
      return withChange("A pergunta do `if` vai entre parênteses.\n→ Escreve `if (" + (cond || "player.x > 100") + ") {`", function () {
        var q = /\bif\s+(.*?)\s*\{\s*$/.exec(src);
        return q && T.put(at(q.index), q[0].replace(/\s+$/, "").length, "if (" + code.substr(at(q.index) + q[0].indexOf(q[1]), q[1].length) + ") {");
      });
    }
    if (/\belse\s*\(/.test(src)) return withChange("O `else` não tem pergunta.\n→ Se queres outra pergunta, usa `else if (...) { ... }`", here(/\belse\s*\(/, "else if ("));

    var r = brackets(code) ? repair(code) : null, bh = r ? repairHint(code, r) : brackets(code) ? tangledHint(code) : "";
    if (r) hintChange = r.edits;

    // A string that is not closed: the quote goes where the line can be read again.
    if (/Invalid or unexpected token|unterminated string|string literal contains/i.test(message)) withChange("", function () { return quoteChange(code, line, T); });
    if (/missing \) after argument list|expected '\)'/i.test(message))
      return bh || "Falta fechar um `(`, ou falta uma `,` entre dois valores dentro dos parênteses.\n→ Confirma que cada `(` tem o seu `)`.";
    if (/Unexpected end of input|end of script|missing \} /i.test(message))
      return bh || "O código acaba a meio.\n→ Fecha o que ficou aberto: `}`, `)` ou `]`.";
    if (/Unexpected token '?[)}\]]'?|unexpected token: '?[)}\]]/i.test(message))
      return bh || "Há um fecho (`)`, `}` ou `]`) num sítio onde não era esperado.\n→ Confirma se não está a mais.";
    if (/Unexpected token '?else'?/i.test(message))
      return "Antes do `else` tem de vir o `}` do `if`.\n→ Confirma que não há um `;` ou um `}` a mais entre os dois.";
    if (/Unexpected string/i.test(message))
      return bh || "Há um texto (entre aspas) que aparece do nada.\n→ Escreve uma `,` antes dele (entre propriedades: `{ color: \"red\", size: 40 }`), ou um `+` para juntar textos.";
    if (/Unexpected number/i.test(message))
      return "Há um número que aparece do nada.\n→ Escreve antes dele o que falta: um `=`, uma `,` ou um sinal (`+`, `-`...).";
    // right: function () { ... }   (no comma)   enter: function () { ... }
    var key = /^\s*([\w$]+)\s*:/.exec(src);
    if (/Unexpected identifier/i.test(message) && key && line > 1)
      return withChange("Falta uma `,` antes de `" + key[1] + ":`: entre cada tecla (ou propriedade) vai uma vírgula.\n→ Escreve `,` no fim da linha " + (line - 1) + ", depois do `}`.", function () {
        var k = at(0);   // after what is written before this line
        while (k > 0 && /\s/.test(T.text[k - 1])) k--;
        return /[}\])\w"']/.test(T.text[k - 1]) && T.put(k, 0, ",");
      });
    if (/Unexpected identifier/i.test(message))
      return "Há um nome que aparece do nada.\n→ Normalmente falta uma `,` na linha de cima (entre propriedades de um objeto), um `.` (`player.x`) ou um operador.";
    if (/Invalid or unexpected token|illegal character|unterminated string|string literal contains an unescaped line break/i.test(message))
      return "Há aspas por fechar ou um carácter estranho nesta linha.\n→ Cada texto começa e acaba com as mesmas aspas: `\"azul\"`";
    if (/Unexpected token '?='?/i.test(message))
      return "Há um `=` num sítio estranho: `=` muda o valor de uma variável, e do lado esquerdo tem de estar uma variável ou propriedade (`player.x = 10`).\n→ Para comparar, usa `===`.";
    if (/Unexpected token '?\.'?/i.test(message))
      return "Há um `.` num sítio estranho.\n→ O ponto vai colado entre o objeto e a propriedade: `player.x`, nunca no início nem duas vezes seguidas.";
    if (/Unexpected token ':'/i.test(message))
      return "Os `:` só se usam dentro de `{ }` de um objeto: `{ color: \"red\" }`.\n→ Para guardar um valor numa variável, usa `=`.";
    if (/Identifier '([^']+)' has already been declared|redeclaration of/i.test(message)) {
      var name = (/'([^']+)'/.exec(message) || [])[1] || "esta variável";
      var firsts = blank(code).split("\n"), isFn = new RegExp("\\blet\\s+" + name.replace(/\$/g, "\\$") + "\\s*=\\s*function\\b"), isLet = new RegExp("\\blet\\s+" + name.replace(/\$/g, "\\$") + "(?![\\w$])");
      var firstAt = firsts.findIndex(function (l) { return isLet.test(l); }) + 1, again = firstAt && firstAt !== line ? " (linha " + firstAt + ")" : "";
      var two = twice(code).filter(function (d) { return d.name === name; })[0];
      if (two) return withChange(twiceHint(two), function () { return two.join && two.join.edits; });
      if (isFn.test(src)) return "Já há outra função chamada `" + name + "`" + again + ": cada uma precisa do seu nome.\n→ Muda o nome desta, ou apaga a que está a mais.";
      // the same line twice (let coins = newList();): the second one goes
      var same = again && firsts[firstAt - 1].replace(/[\s;]/g, "") === src.replace(/[\s;]/g, "") && src.replace(/[\s;]/g, "");
      if (same && T.opener(at(0)) < 0)
        return withChange("A variável `" + name + "` já foi criada com a mesma linha" + again + ".\n→ Apaga esta linha (" + line + ").", function () { return T.cut(at(/\S/.exec(src).index), at(src.replace(/\s+$/, "").length)); });
      return withChange("A variável `" + name + "` já foi criada antes com `let`" + again + ".\n→ Para mudar o valor dela, não repitas o `let`: escreve só `" + name + " = ...`", function () {
        var d = new RegExp("\\b(?:let|const|var)\\s+" + T.esc(name) + "(?![\\w$])").exec(src), from = at(d.index), end = T.endOf(from);
        return /^\s*=/.test(src.slice(d.index + d[0].length)) ? T.put(from, d[0].length, name) : T.cut(from, end);   // let enemy; twice: the second one goes
      });
    }
    if (/Missing initializer in const/i.test(message))
      return withChange("Uma `const` tem de receber logo um valor: `const speed = 4;`.\n→ Se o valor só vem depois, usa `let`.", here(/\bconst\b/, "let"));
    if (/Illegal return/i.test(message))
      return "O `return` só pode estar dentro de uma função.\n→ Confirma se não fechaste a função `}` antes dele.";
    if (/Unexpected token/i.test(message))
      return bh || "Há um símbolo num sítio onde não era esperado.\n→ Compara esta linha com um exemplo da documentação.";
    return bh;
  }

  // The lists of the code: let coins = newList();
  function listsIn(text) {
    var re = /([A-Za-z_$][\w$]*)\s*=\s*newList\s*\(/g, m, out = [];
    while ((m = re.exec(text))) out.push(m[1]);
    return out;
  }
  // walk.add("img/...png"): a list of pictures, for an animation. (The text keeps its quotes in blank().)
  function hasPictures(list, text) {
    return new RegExp("(^|[^.\\w$])" + list.replace(/\$/g, "\\$") + "\\s*\\.\\s*add\\s*\\(\\s*[\"'`]").test(text);
  }
  function objectLists(text) { return listsIn(text).filter(function (l) { return !hasPictures(l, text); }); }
  // coins.getNewPosition(): the function is of one coin, not of the whole list.
  function listHint(list, fn) {
    return "`" + list + "` é a lista toda, e `" + fn + "` é de um objeto só.\n→ Para o objeto em que o player toca: `player.getTouching(" + list + ")." + fn + "(...)`";
  }
  // The folders of img/sprites/: [how many pictures (1.png, 2.png...), the other ones], to suggest the right path,
  // also when an old one is written. Written by tools/sync.py: don't change it by hand.
  var SPRITES = {
    "characters/animals/angrypig": [0, "angrypig"],
    "characters/animals/angrypig/hit": [4],
    "characters/animals/angrypig/idle": [6],
    "characters/animals/angrypig/left": [10, "stand"],
    "characters/animals/angrypig/run": [8],
    "characters/animals/bat": [0, "bat"],
    "characters/animals/bat/hit": [4],
    "characters/animals/bat/idle": [8],
    "characters/animals/bat/left": [7, "stand"],
    "characters/animals/bird/blue": [0, "blue"],
    "characters/animals/bird/blue/down": [8, "stand"],
    "characters/animals/bird/blue/left": [8, "stand"],
    "characters/animals/bird/blue/up": [8, "stand"],
    "characters/animals/bird/white": [0, "white"],
    "characters/animals/bird/white/down": [8, "stand"],
    "characters/animals/bird/white/left": [8, "stand"],
    "characters/animals/bird/white/up": [8, "stand"],
    "characters/animals/bluebird": [0, "bluebird"],
    "characters/animals/bluebird/hit": [4],
    "characters/animals/bluebird/left": [8],
    "characters/animals/bunny": [0, "bunny"],
    "characters/animals/bunny/hit": [4],
    "characters/animals/bunny/idle": [8],
    "characters/animals/bunny/left": [12, "stand"],
    "characters/animals/cat/gray": [0, "gray"],
    "characters/animals/cat/gray/down": [8, "stand"],
    "characters/animals/cat/gray/left": [8, "stand"],
    "characters/animals/cat/gray/up": [8, "stand"],
    "characters/animals/cat/orange": [0, "orange"],
    "characters/animals/cat/orange/down": [8, "stand"],
    "characters/animals/cat/orange/left": [8, "stand"],
    "characters/animals/cat/orange/up": [8, "stand"],
    "characters/animals/chameleon": [0, "chameleon"],
    "characters/animals/chameleon/hit": [4],
    "characters/animals/chameleon/idle": [8],
    "characters/animals/chameleon/left": [7, "stand"],
    "characters/animals/chicken": [0, "chicken"],
    "characters/animals/chicken/hit": [4],
    "characters/animals/chicken/idle": [10],
    "characters/animals/chicken/left": [10, "stand"],
    "characters/animals/duck": [0, "duck"],
    "characters/animals/duck/hit": [4],
    "characters/animals/duck/left": [8],
    "characters/animals/fox": [0, "fox"],
    "characters/animals/fox/down": [8, "stand"],
    "characters/animals/fox/left": [8, "stand"],
    "characters/animals/fox/up": [8, "stand"],
    "characters/animals/raccoon": [0, "raccoon"],
    "characters/animals/raccoon/down": [8, "stand"],
    "characters/animals/raccoon/left": [8, "stand"],
    "characters/animals/raccoon/up": [8, "stand"],
    "characters/ghosts/blinky": [0, "blinky"],
    "characters/ghosts/blinky/down": [2],
    "characters/ghosts/blinky/left": [2],
    "characters/ghosts/blinky/up": [2],
    "characters/ghosts/clyde": [0, "clyde"],
    "characters/ghosts/clyde/down": [2],
    "characters/ghosts/clyde/left": [2],
    "characters/ghosts/clyde/up": [2],
    "characters/ghosts/inky": [0, "inky"],
    "characters/ghosts/inky/down": [2],
    "characters/ghosts/inky/left": [2],
    "characters/ghosts/inky/up": [2],
    "characters/ghosts/pinky": [0, "pinky"],
    "characters/ghosts/pinky/down": [2],
    "characters/ghosts/pinky/left": [2],
    "characters/ghosts/pinky/up": [2],
    "characters/ghosts/scared": [0, "scared"],
    "characters/ghosts/scared/blue": [2],
    "characters/ghosts/scared/white": [2],
    "characters/guy": [0, "guy"],
    "characters/guy/down": [2],
    "characters/guy/left": [8, "stand"],
    "characters/guy/up": [2],
    "characters/pacman": [0, "pacman"],
    "characters/pacman/left": [3],
    "characters/pacman/up": [3],
    "characters/radish": [0, "radish"],
    "characters/radish/hit": [4],
    "characters/radish/idle": [5],
    "characters/radish/left": [8, "stand"],
    "characters/robot/blue": [0, "blue"],
    "characters/robot/blue/down": [4, "stand"],
    "characters/robot/blue/left": [4, "stand"],
    "characters/robot/blue/up": [4, "stand"],
    "characters/robot/red": [0, "red"],
    "characters/robot/red/down": [4, "stand"],
    "characters/robot/red/left": [4, "stand"],
    "characters/robot/red/up": [4, "stand"],
    "characters/skull": [0, "skull"],
    "characters/skull/hit": [4],
    "characters/skull/left": [6],
    "items": [0, "apple", "strawberry"],
    "items/fruits/apple": [7, "apple"],
    "items/fruits/bananas": [7, "bananas"],
    "items/fruits/cherries": [7, "cherries"],
    "items/fruits/collected": [6],
    "items/fruits/kiwi": [7, "kiwi"],
    "items/fruits/melon": [7, "melon"],
    "items/fruits/orange": [7, "orange"],
    "items/fruits/pineapple": [7, "pineapple"],
    "items/fruits/strawberry": [7, "strawberry"]
  };
  var PICTURES = [], FOLDERS = [];
  function allPictures() {
    if (PICTURES.length) return;
    Object.keys(SPRITES).forEach(function (folder) {
      var has = SPRITES[folder];
      if (has[0] || has.indexOf(folder.split("/").pop()) > 0) FOLDERS.push(folder);
      has.slice(1).forEach(function (name) { PICTURES.push(folder + "/" + name + ".png"); });
      for (var n = 1; n <= has[0]; n++) PICTURES.push(folder + "/" + n + ".png");
    });
  }
  // The closest one: the most folders in common, and the same name. A path without .png is a folder.
  function closestPicture(path) {
    allPictures();
    var parts = path.toLowerCase().replace(/\\+/g, "/").split("/").filter(Boolean), last = parts.pop() || "", isFile = /\.\w+$/.test(last), file = last.replace(/\.\w+$/, "");
    if (!isFile) { parts.push(last); file = ""; }
    if (/^\d*$/.test(file)) file = "";
    parts = parts.filter(function (p) { return !/^(\.\.?|site|img|sprites|characters|items)$/.test(p); });
    var best = "", bestScore = 0;
    (isFile ? PICTURES : FOLDERS).forEach(function (p) {
      var words = p.split("/"), name = isFile ? words.pop().replace(".png", "") : "", score = 0;
      parts.forEach(function (w) { score += words.indexOf(w) >= 0 ? 4 : w.length > 2 && closest(w, words) ? 3 : 0; });
      if (file) score += name === file ? 6 : file.length > 2 && closest(file, [name]) ? 4 : words.indexOf(file) >= 0 ? 1 : 0;
      if (score && name && (p.indexOf("items/" + name) === 0 || name === words[words.length - 1])) score += 0.5;   // between equals, the simple picture: pacman/pacman.png, items/apple.png
      if (score > bestScore || (score === bestScore && score && p.length < best.length)) { best = p; bestScore = score; }
    });
    return best ? "sprites/" + best : "";
  }

  // A function of the library written with a typo, as it should be: lop -> loop, isPresed -> Keyboard.isPressed. ("" if none is close)
  function libraryName(name) {
    var loose = closest(name, LOOSE);
    if (loose && (name.length > 5 || distance(name.toLowerCase(), loose.toLowerCase()) <= 1)) return loose;
    if (name.length < 6) return "";   // short names are close to too many things
    for (var k in OWNED) {
      var own = closest(name, OWNED[k]);
      if (own) return k + "." + own;
    }
    var fn = closest(name, OBJECT_ONLY);
    return fn ? (fn === "getNewPosition" ? "coin." : "player.") + fn : "";
  }
  var DELAY_HINT = "`Game.delay` não é uma função: tem duas lá dentro, `add` e `cancel`.\n→ Escreve `Game.delay.add(1000, function () { ... });`";

  // Where a picture's path is written in the code.
  function pictureAt(code, path) {
    var short = path.replace(/^(?:.*\/)?(?=sprites\/)/, ""), re = /(["'`])([^"'`\n]+)\1/g, m;
    function plain(p) { return p.replace(/\\+/g, "/").replace(/^(?:\.\/)?(?:img\/)?/, ""); }
    while ((m = re.exec(code))) if (m[2] === path || plain(m[2]) === plain(short)) return [{ from: m.index + 1, to: m.index + 1 + m[2].length, text: m[2] }];
    return null;
  }

  // ---- Errors while running: the code started but something went wrong ----
  function running(message, code, line, win) {
    var names = namesIn(code).concat(LIBRARY), T = tools(code);
    var m;
    // up: player.move(0, -speed)   ->   up: function () { player.move(0, -speed); }
    function keyChange(re) {
      var board = /\bKeyboard\s*\.\s*\w+\s*\(\s*\{/.exec(T.text), k = board && re.exec(T.text.slice(board.index)), from, end, what;
      if (!k) return null;
      from = board.index + k.index + k[0].length;
      end = T.entryEnd(from - 1);
      while (/\s/.test(code[from])) from++;
      what = code.slice(from, end);
      if (/^function\b/.test(what)) return null;
      return T.put(from, end - from, "function () { " + what + (/\)$/.test(what) ? "" : "()") + "; }");
    }
    // let coins;   let coins = [];   ->   let coins = newList();
    function listChange(name) {
      var d = new RegExp("\\b(?:let|const|var)\\s+" + T.esc(name) + "(?![\\w$])").exec(T.text), at = d && d.index + d[0].length;
      if (!d) return null;
      var end = T.endOf(d.index);
      return T.opener(d.index) < 0 && !/^\s*=\s*(Draw|function)\b/.test(T.text.slice(at)) && T.put(at, end - at, " = newList();");
    }
    function replaced(re, to) { return function () { return T.onLine(line, re, to); }; }   // on the line of the error

    // What the library itself says ("jszerojogo: loop() precisa de uma função..."): already in plain words.
    if (/jszerojogo: loop\(\) precisa/.test(message)) {
      var noNumber = /\bloop\s*\(\s*(?=function\b)/.exec(T.text);
      if (noNumber) return withChange("O `loop` precisa de saber quantas vezes repete.\n→ Escreve o número antes da função: `loop(5, function () { ... });`", function () { return T.put(noNumber.index + noNumber[0].length, 0, "5, "); });
      return "O `loop` precisa de uma função à volta do que queres repetir.\n→ Escreve `loop(5, function () { ... });`, com o `coins.add(...)` entre as `{ }`.";
    }
    if (/jszerojogo: add\(\) recebe/.test(message))
      return "O `add` recebe um objeto criado com `Draw`.\n→ Escreve por exemplo `coins.add(Draw.circle());`";
    if ((m = /não consegui carregar a imagem "([^"]*)"/.exec(message))) {
      allPictures();
      if (PICTURES.indexOf(m[1].replace(/^(?:\.\/)?(?:img\/)?sprites\//, "")) >= 0) return "A imagem `" + m[1] + "` existe, mas não chegou a carregar.\n→ Confirma a ligação à internet, e corre o jogo outra vez.";
      // There is no right/ folder: the left/ one, turned.
      var other = m[1].replace(/^(?:.*\/)?sprites\//, "").replace(/\/right(?=\/|$)/, "/left").replace(/\/$/, "");
      if (/\/right(\/|$)/.test(m[1]) && SPRITES[other.replace(/\/[^\/]+\.png$/, "")]) {
        var right = pictureAt(code, m[1]), whole = right && T.startOf(right[0].from), whoseIs = (right && /^([\w$]+)\s*=/.exec(T.text.slice(whole)) || [])[1];
        return withChange("Não há imagens para a direita: só para a esquerda.\n→ Usa `sprites/" + other + "` e vira-a com `" + (whoseIs || "player") + ".flipX = true;`", function () {
          if (!right) return null;
          right[0].text = "sprites/" + other;
          return T.all(right, whoseIs && !new RegExp("\\b" + T.esc(whoseIs) + "\\s*\\.\\s*flipX\\s*=").test(T.text) ? T.after(whole, whoseIs + ".flipX = true;") : []);
        });
      }
      var pic = closestPicture(m[1]);
      return withChange((/\.\w+$/.test(m[1]) ? "Não encontro a imagem `" : "Não encontro a pasta `") + m[1] + "`.\n→ " + (pic ? "Querias escrever `" + pic + "`?" : "Confirma o caminho, letra a letra: começa por `sprites/`."), function () { var path = pic && pictureAt(code, m[1]); if (path) path[0].text = pic; return path; });
    }

    if (/onUpdate\(\) precisa de uma função|startGame\(\) precisa de uma função/.test(message)) {
      var isRun = /onUpdate/.test(message);
      return "`Game." + (isRun ? "onUpdate" : "startGame") + "` recebe só o nome da função, sem `( )`.\n→ Escreve `Game." + (isRun ? "onUpdate(run);`" : "startGame(start);`");
    }
    if (/chama newGame\(\) antes|createGame\(\) antes/.test(message))
      return withChange("O jogo ainda não foi criado.\n→ No início do ficheiro, escreve `Game.createGame();`", function () { return !/\bcreateGame\s*\(/.test(T.text) && T.put(0, 0, "Game.createGame();\n"); });
    if ((m = /a tecla "([^"]*)" precisa de uma função/.exec(message)))
      return withChange("A tecla `" + m[1] + "` precisa de uma função, que corre quando a carregas.\n→ Escreve `" + m[1] + ": function () { ... }`", function () { return keyChange(new RegExp("(^|[{,\\s])" + T.esc(m[1]) + "\\s*:", "i")); });
    // startGame() without start: nothing is created, and run finds everything empty.
    if (/Cannot (read|set)|is undefined/.test(message) && /\bstart\s*=\s*function\b/.test(blank(code)) && /\bcreateGame\b/.test(code) && !/\bstartGame\s*\(\s*\w/.test(blank(code)))
      return "A `start` nunca corre, por isso ainda não há nenhum objeto.\n→ No fim do ficheiro, escreve `Game.startGame(start);`";
    // up: player.move(0, -speed): runs at once, before start().
    if (/Cannot read|is undefined/.test(message) && (m = /^\s*(up|down|left|right|enter|space|[a-z])\s*:\s*(?!function\b)([\w$.]+\s*\(.*\))/.exec(lineOf(code, line))))
      return withChange("A tecla `" + m[1] + "` precisa de uma função à volta: assim a linha corre logo, sem carregares em nada.\n→ Escreve `" + m[1] + ": function () { " + m[2] + "; }`", function () { return keyChange(new RegExp("(^|[{,\\s])" + T.esc(m[1]) + "\\s*:")); });

    if ((m = /^(?:ReferenceError: )?(someConditionIsTrue|doSomething) is not defined/.exec(message)))
      return "`" + m[1] + "` é só um exemplo do guia, não existe no jogo.\n→ Troca-o " + (m[1] === "doSomething" ? "pelo código que deve correr." : "pela tua pergunta, como `player.isTouching(coin)`.");
    // "enmy is not defined", "x is not defined", "game is not defined"
    if ((m = /^(?:ReferenceError: )?([\w$]+) is not defined/.exec(message))) {
      var name = m[1];
      if (/^(true|false)$/i.test(name)) return withChange("`" + name + "` escreve-se com letra pequena.\n→ Escreve `" + name.toLowerCase() + "`.", function () { return T.rename(name, name.toLowerCase()); });
      if (/^(if|let|else|function|return)$/i.test(name)) return withChange("`" + name + "` escreve-se com letra pequena (maiúsculas e minúsculas contam).\n→ Escreve `" + name.toLowerCase() + "`.", function () { return T.rename(name, name.toLowerCase()); });
      if (/^(new_?lists?|lists?)$/i.test(name)) return withChange("Uma lista cria-se com `newList()`, com L grande.\n→ Escreve `let coins = newList();`", replaced(new RegExp("\\b(?:new\\s+)?" + name + "\\b(?:\\s*\\(\\s*\\))?"), "newList()"));
      var path = name === "sprites" && /\bimage\s*\(\s*([\w.\/-]+\.(?:png|jpe?g|gif))/i.exec(code.split("\n")[line - 1] || "");
      if (path) return withChange("O caminho da imagem vai entre aspas.\n→ Escreve `Draw.image(\"" + path[1] + "\")`", replaced(/(\bimage\s*\(\s*)([\w.\/-]+\.(?:png|jpe?g|gif))/i, "$1\"$2\""));
      // position: center, color: red: a word that should be a text.
      var words = new RegExp("([\\w$]+)\\s*(?::|=(?!=))\\s*" + name.replace(/\$/g, "\\$") + "(?![\\w$(.])").exec(lineOf(code, line));
      if (words && /^(position|color|align|name|image)$/.test(words[1]) && namesIn(code).filter(function (n) { return n === name; }).length && !new RegExp("\\blet\\s+" + name.replace(/\$/g, "\\$") + "(?![\\w$])").test(blank(code)))
        return withChange("`" + name + "` é um texto, e os textos vão entre aspas.\n→ Escreve `" + words[1] + (words[0].indexOf(":") > 0 ? ": " : " = ") + "\"" + name + "\"`", function () { return T.rename(name, "\"" + name + "\"", T.lineFrom(line), T.lineEnd(T.lineFrom(line))); });
      var sameWord = names.filter(function (n) { return n !== name && n.toLowerCase() === name.toLowerCase(); })[0];
      if (sameWord) return withChange("Não existe " + (new RegExp("(^|[^.\\w$])" + name.replace(/\$/g, "\\$") + "\\s*\\(").test(blank(code)) ? "nenhuma função chamada" : "nada chamado") + " `" + name + "` (maiúsculas e minúsculas contam).\n→ Querias dizer `" + sameWord + "`?", function () { return T.rename(name, sameWord); });
      if (name === "score" || name === "points")
        return withChange("`" + name + "` sozinho não existe: os pontos são de um objeto.\n→ Escreve `player.score` (para somar um ponto: `player.addScore(1)`).", function () { return !new RegExp("\\blet\\s+" + name + "\\b").test(T.text) && T.rename(name, "player.score"); });
      if (name === "isGameOver") return withChange("`isGameOver` é do `Game`.\n→ Escreve `Game.isGameOver`.", function () { return T.rename(name, "Game.isGameOver"); });
      if (name === "delay") return withChange(DELAY_HINT, function () { return T.onLine(line, /(^|[^.\w$])delay\s*(?:\.\s*add\s*)?\(/, "$1Game.delay.add("); });
      if (OBJECT_ONLY.concat(["move", "show", "hide", "remove"]).indexOf(name) >= 0) {
        // (the tip of that line knows which object it is)
        var told = lint(code).filter(function (w) { return w.line === line && (w.message.indexOf("`" + name + "()`") === 0 || /^Aqui há uma vírgula/.test(w.message)); })[0], whose = told && told.edits.length && !/\($/.test(told.edits[0].text) ? told.edits[0].text.slice(0, -1) : name === "getNewPosition" ? "coin" : "player";
        return withChange("`" + name + "()` é uma função de um objeto.\n→ Diz de qual, com um ponto: `" + whose + "." + name + "()`",
                          function () { return told && told.edits.length ? told.edits : new RegExp("\\b" + whose + "\\b").test(T.text) && T.rename(name, whose + "." + name, T.lineFrom(line), T.lineEnd(T.lineFrom(line))); });
      }
      // gameOver("..."), square(...), onHold(...): a function of Game, Draw or Keyboard, without its owner.
      var lib = ownerOf(name);
      if (lib) return withChange("`" + name + "` é uma função do `" + lib + "`.\n→ Escreve `" + lib + "." + name + "(...)`.", function () { return T.rename(name, lib + "." + name); });
      var word = closest(name, ["function", "return", "false", "while", "typeof"]);
      if (word && name.length >= 5) return withChange("Não existe `" + name + "`: é um erro de escrita.\n→ Escreve `" + word + "`.", function () { return T.rename(name, word); });
      if (PROPERTIES.indexOf(name) >= 0) {
        // -speedX: whose? The object already named on the line (enemy.speedX = -speedX), or else the player.
        var mine = (new RegExp("([\\w$]+)\\s*\\.\\s*" + name + "\\b").exec(lineOf(code, line)) || [])[1] || "player";
        return withChange("`" + name + "` sozinho não existe: é uma propriedade de um objeto.\n→ Diz de quem é, com um ponto: `" + mine + "." + name + "`", function () { return new RegExp("(^|[^.\\w$])" + T.esc(mine) + "(?![\\w$])").test(T.text) && T.rename(name, mine + "." + name, T.lineFrom(line), T.lineEnd(T.lineFrom(line))); });
      }
      // The function exists, but inside another one: from here it can't be seen.
      var bare = blank(code), q = name.replace(/\$/g, "\\$");
      if (new RegExp("\\b(?:let|const|var)\\s+" + q + "\\s*=\\s*function\\b").test(bare))
        return "A função `" + name + "` está dentro de outra função: cá fora não existe.\n→ Tira-a de lá de dentro e põe-na " + inSection(code, "functions", "ao lado das outras") + ".";
      // coins.add(...) without the list; coin, when the coins are already in a list.
      if (new RegExp("\\b" + q + "\\s*\\.\\s*add\\s*\\(").test(bare))
        return "Ainda não existe nenhuma lista `" + name + "`.\n→ Cria-a " + inSection(code, "variables", "no topo, ao lado de `let player;`") + ": `let " + name + " = newList();`";
      var list = listsIn(bare).filter(function (l) { return l === name + "s"; })[0];
      if (list)
        return withChange("A variável `" + name + "` já não existe: agora está tudo na lista `" + list + "`.\n→ Troca `" + name + "` por `" + list + "`: `player.isTouching(" + list + ")`", function () {   // coin. -> player.getTouching(coins).   isTouching(coin) -> isTouching(coins)
          return T.rename(name, list).map(function (e) { if (/^\s*\./.test(T.text.slice(e.to))) e.text = "player.getTouching(" + list + ")"; return e; });
        });
      // touchEnemy(): called, but nobody wrote it.
      if (new RegExp("(^|[^.\\w$])" + q + "\\s*\\(").test(lineOf(code, line) || bare)) {
        var nearFn = closest(name, names);
        if (nearFn) return withChange("Não existe nenhuma função chamada `" + name + "` (maiúsculas e minúsculas contam).\n→ Querias dizer `" + nearFn + "`?", function () { return T.rename(name, nearFn); });
        var known = libraryName(name);
        if (known) return withChange("Não existe nenhuma função chamada `" + name + "` (maiúsculas e minúsculas contam).\n→ Querias dizer `" + known + "(...)`?", function () { return T.rename(name, known); });
        return "Estás a chamar `" + name + "()`, mas ainda não escreveste essa função.\n→ Cria-a " + inSection(code, "functions", "ao lado das outras") + ": `let " + name + " = function () { ... };`";
      }
      // enemy, coin... used but never declared.
      var near = closest(name, names);
      if (/^(enemy|enemies|coin|coins|player)\d*$/i.test(name) || !near && /(enemy|coin|player)\d*$/i.test(name))
        return "Ainda não existe nenhuma variável `" + name + "`.\n→ Declara `let " + name + ";` " + inSection(code, "variables", "no topo, ao lado de `let player;`") + ", e cria-o no `start`: `" +
               name + " = Draw." + (/coin/i.test(name) ? "circle" : "square") + "(...)`.";
      if (near) return withChange("Não existe nada chamado `" + name + "` (maiúsculas e minúsculas contam).\n→ Querias dizer `" + near + "`?", function () { return T.rename(name, near); });
      return "Não existe nada chamado `" + name + "`.\n→ Confirma o nome (maiúsculas contam), ou cria a variável com `let " + name + ";` no início do código.";
    }

    // "Draw.Square is not a function", "player is not a function", "Game.width is not a function"
    if ((m = /^(?:TypeError: )?(.+?) is not a function/.exec(message))) {
      var what = m[1].replace(/^\w+\.prototype\./, "");
      var dot = /^([\w$]+)\.([\w$]+)$/.exec(what);
      if (dot) {
        var obj = dot[1], key = dot[2];
        var keys = [];
        try { if (win && win[obj] && typeof win[obj] === "object") keys = Object.keys(win[obj]); } catch (e) {}
        if (!keys.length && LIBRARY.indexOf(obj) < 0) keys = METHODS;
        if (!keys.length && OWNED[obj]) keys = OWNED[obj];
        function renamed(to) { return replaced(new RegExp("\\b" + T.esc(obj) + "\\s*\\.\\s*" + T.esc(key) + "\\b"), to); }
        // Game.width()  ->  Game.width
        function noParens() { var o = T.text.indexOf("(", T.lineFrom(line) + lineOf(code, line).search(new RegExp("\\b" + T.esc(obj) + "\\s*\\.\\s*" + T.esc(key) + "\\s*\\("))), c = T.close(o); return !code.slice(o + 1, c).trim() && T.put(o, c + 1 - o, ""); }
        if (obj === "Game" && key === "delay") return withChange(DELAY_HINT, renamed("Game.delay.add"));
        if (obj === "Game" && key === "isGameOver") return withChange("`Game.isGameOver` não é uma função: é um valor, `true` ou `false`.\n→ Escreve-o sem `( )`: `if (Game.isGameOver) { ... }`", noParens);
        try { if (win && win[obj] && key in win[obj]) return withChange("`" + what + "` existe, mas não é uma função: é um valor.\n→ Usa-o sem `( )`: `" + what + "`", noParens); } catch (e) {}
        if (key === "add" && !ownerOf(obj) && LIBRARY.indexOf(obj) < 0)
          return withChange("`" + obj + "` não é uma lista, por isso não tem o `add`.\n→ No topo, escreve `let " + obj + " = newList();`", function () { return listChange(obj); });
        if (listsIn(blank(code)).indexOf(obj) >= 0) return /^(length|size|count)$/i.test(key) ? withChange("Para saber quantos há na lista, usa `count()`.\n→ Escreve `" + obj + ".count()`", renamed(obj + ".count")) :
          /^push$/i.test(key) ? withChange("Para juntar um objeto à lista, usa `add`.\n→ Escreve `" + obj + ".add(...)`", renamed(obj + ".add")) : /^(is)?touching$/i.test(key) ? withChange("`" + obj + "` é a lista toda: quem pergunta é um objeto só.\n→ Troca a ordem: `player.isTouching(" + obj + ")`",
            function () { return T.onLine(line, new RegExp("\\b" + T.esc(obj) + "\\s*\\.\\s*" + key + "\\s*\\(\\s*([\\w$]+)\\s*\\)"), "$1.isTouching(" + obj + ")"); }) : withChange(listHint(obj, key), renamed("player.getTouching(" + obj + ")." + key));
        if (PROPERTIES.indexOf(key) >= 0) {
          // player.lives(3)  ->  player.lives = 3     player.flipX()  ->  player.flipX = true
          var call = new RegExp("\\b" + T.esc(obj) + "\\s*\\.\\s*" + T.esc(key) + "\\s*\\(([^()]*)\\)").exec(lineOf(code, line)), callAt = call && T.lineFrom(line) + call.index;
          var alone = call && T.startOf(callAt) === callAt && /^\s*(;|\}|$)/.test(T.text.slice(callAt + call[0].length, T.lineEnd(callAt)));
          var value = !alone ? "" : call[1].trim() ? code.substr(callAt + call[0].indexOf("(") + 1, call[1].length).trim() : /^(flip[XY]|visible|bounce)$/.test(key) ? "true" : "";
          if (value) return withChange("`" + what + "` é uma propriedade (um valor), não uma função.\n→ Muda-a com `=`: `" + what + " = " + value + ";`", function () { return T.put(callAt, call[0].length, what + " = " + value); });
          return withChange("`" + what + "` é uma propriedade (um valor), não uma função.\n→ Escreve-a sem `( )`: `" + what + "`", alone ? null : noParens);
        }
        if (obj === "Draw" && /^draw./i.test(key) && keys.indexOf(key.slice(4).toLowerCase()) >= 0) return withChange("`Draw` não tem a função `" + key + "`.\n→ Escreve `Draw." + key.slice(4).toLowerCase() + "(...)`", renamed("Draw." + key.slice(4).toLowerCase()));
        var near2 = closest(key, keys);
        if (near2) return withChange("`" + obj + "` não tem a função `" + key + "`.\n→ Querias dizer `" + obj + "." + near2 + "(...)`?", renamed(obj + "." + near2));
        return "`" + obj + "` não tem nenhuma função chamada `" + key + "`.\n→ Confirma o nome na documentação (maiúsculas contam).";
      }
      if (/\.score\.add$/.test(what)) return withChange("`" + what.replace(/\.add$/, "") + "` é só um número.\n→ Para somar um ponto, escreve `" + what.replace(/\.score\.add$/, "") + ".addScore(1);`", replaced(/\.\s*score\s*\.\s*add\s*\(/, ".addScore("));
      if (/isTouching\(/.test(what)) return withChange("`isTouching` só responde `true` ou `false`: não dá o objeto.\n→ Para o objeto em que o player toca, escreve `" + what.replace("isTouching", "getTouching").replace("(...)", "(coins)") + "(...)`", replaced(/\bisTouching\b/, "getTouching"));
      if (listsIn(blank(code)).indexOf(what) >= 0) return withChange("`" + what + "` é uma lista, não uma função.\n→ Para juntar um objeto, falta o `.add`: `" + what + ".add(Draw...);`", replaced(new RegExp("(^|[^.\\w$])" + T.esc(what) + "\\s*\\("), "$1" + what + ".add("));
      return "`" + what + "` não é uma função, por isso não pode levar `( )`: só se põem parênteses depois de funções (`start()`, `Draw.square()`).\n→ Se `" +
             what + "` é uma variável, usa-a sem parênteses.";
    }

    // "Cannot read properties of undefined (reading 'x')", "player is undefined"
    if ((m = /Cannot (?:read|set) propert(?:y|ies) of (undefined|null)(?: \((?:reading|setting) '([^']+)'\))?/.exec(message)) ||
        (m = /([\w$.]+) is (undefined|null)/.exec(message))) {
      var prop = m[2] && m[2] !== "undefined" && m[2] !== "null" ? m[2] : "";
      var src = lineOf(code, line);
      // "player.getTouching(coins).getNewPosition()" with nothing touched: getTouching gave null.
      if ((m[1] === "null" || m[2] === "null") && /getTouching\s*\(/.test(src))
        return withChange("`getTouching` não encontrou nada em que o player toque, e deu `null`.\n→ Põe esta linha dentro do `if` que pergunta primeiro: `if (player.isTouching(coins)) { ... }`", function () {
          var g = /([\w$]+)\s*\.\s*getTouching\s*\(\s*([\w$]+)\s*\)/.exec(src), from = g && T.startOf(T.lineFrom(line) + g.index), end = g && T.endOf(from), ind = T.indent(from);
          return g && T.put(from, end - from, "if (" + g[1] + ".isTouching(" + g[2] + ")) {\n" + T.shifted(code.slice(from, end), ind, ind + "  ") + "\n" + ind + "}");
        });
      var owner = prop ? (new RegExp("([\\w$.]+)\\s*\\.\\s*" + prop.replace(/\$/g, "\\$") + "\\b").exec(src) || [])[1] : "";
      var who = owner ? "`" + owner + "`" : "A variável antes do ponto";
      if (prop === "add" && /^[\w$]+$/.test(owner))
        return withChange(who + " ainda está vazia: falta criar a lista.\n→ No topo, escreve `let " + owner + " = newList();`", function () { return listChange(owner); });
      // let enemy = Draw.square() inside start(): that is another enemy, only inside start. The one on top stays empty.
      if (owner && /^[\w$]+$/.test(owner)) {
        var bl = blank(code), lets = new RegExp("\\b(?:let|const|var)\\s+" + owner.replace(/\$/g, "\\$") + "\\b", "g"), lm, top = false, inner = false;
        while ((lm = lets.exec(bl))) {
          var pre = bl.slice(0, lm.index);
          if ((pre.match(/\{/g) || []).length > (pre.match(/\}/g) || []).length) inner = true; else top = true;
        }
        if (top && inner)
          return "`" + owner + "` está vazia porque escreveste `let " + owner + " = ...` dentro de uma função: isso cria outra `" + owner +
                 "`, que só existe lá dentro.\n→ Tira o `let` de dentro da função: `" + owner + " = Draw." + (/coin/i.test(owner) ? "circle" : "square") + "(...)`.";
      }
      // enemy.lives = 3;   enemy = Draw.square(...);   the line comes before the one that creates it.
      var lineAt = T.lineFrom(line), made = owner && /^[\w$]+$/.test(owner) && new RegExp("(^|[;{}\\n])([ \\t]*)" + T.esc(owner) + "\\s*=\\s*Draw\\b").exec(T.text.slice(lineAt));
      if (made && T.startOpen >= 0 && T.opener(lineAt) === T.startOpen) {
        var madeAt = lineAt + made.index + made[1].length + made[2].length, early = lineAt + T.indent(lineAt).length;
        if (T.opener(madeAt) === T.startOpen)
          return withChange("Esta linha corre antes de o `" + owner + "` ser criado (linha " + T.text.slice(0, madeAt).split("\n").length + "): ainda está vazio.\n→ Põe-na depois de `" + owner + " = Draw...`.",
                            function () { return T.moved(early, T.endOf(early), T.after(madeAt, T.shifted(code.slice(early, T.endOf(early)), T.indent(early), ""))); });
      }
      // The line is outside every function: it runs as soon as the game opens, before start().
      var before = blank(code).split("\n").slice(0, Math.max(0, line - 1)).join("\n");
      var outside = line && (before.match(/\{/g) || []).length === (before.match(/\}/g) || []).length;
      var runName = /\bgame\s*\.\s*run\s*=/.test(code) ? "game.run" : "run()";
      if (outside && owner) {
        var rule = ruleFor(src);
        return "Esta linha está fora das funções: corre uma vez, logo ao abrir o jogo, quando " + who + " ainda está vazia (o `" +
               (/\bgame\s*\.\s*start\s*=/.test(code) ? "game.start" : "start()") + "` ainda não correu).\n→ " +
               (new RegExp("^\\s*" + T.esc(owner) + "\\s*\\.\\s*[\\w$]+\\s*=(?!=)").test(src) && T.startOpen >= 0 ? "Põe-na dentro do `start()`, depois de criares o `" + owner + "`." :
                rule ? "Põe-na dentro de uma função `" + rule.fn + "`, e chama-a no `" + runName + "`."
                     : "Põe-na dentro de uma função, e chama-a no `" + runName + "`.");
      }
      return who + " ainda está vazia (`undefined`): ainda não tem um objeto lá dentro.\n→ Dá-lhe um objeto no `start`: `" +
             (owner || "player") + " = Draw." + (/coin/i.test(owner) ? "circle" : "square") + "(...)`. (Ou isto corre antes do `start`?)";
    }

    if ((m = /Cannot access '([^']+)' before initialization/.exec(message)))
      return withChange("Estás a usar `" + m[1] + "` antes da linha que a cria com `let`.\n→ Põe o `let " + m[1] + "` mais acima no código.", function () {
        var d = new RegExp("\\b(?:let|const|var)\\s+" + T.esc(m[1]) + "(?![\\w$])").exec(T.text), end = d && T.endOf(d.index), use = new RegExp("(^|[^.\\w$])" + T.esc(m[1]) + "(?![\\w$])").exec(T.text);
        if (!d || T.opener(d.index) >= 0 || use.index >= d.index) return null;
        return T.cut(d.index, end).concat(editsFor(code, [{ after: Math.min(placeFor(code, "variables"), line - 1), text: code.slice(d.index, end) }]));
      });
    if (/Assignment to constant variable/.test(message))
      return withChange("Esta variável foi criada com `const`, que não deixa mudar o valor.\n→ Cria-a com `let` em vez de `const`.", function () {
        var set = /([A-Za-z_$][\w$]*)\s*(?:[-+*\/]?=(?!=)|\+\+|--)/.exec(lineOf(code, line)), d = set && new RegExp("\\bconst(?=\\s+" + T.esc(set[1]) + "(?![\\w$]))").exec(T.text);
        return d && T.put(d.index, 5, "let");
      });
    if (/Maximum call stack/.test(message))
      return withChange("Uma função está a chamar-se a si própria sem parar.\n→ Confirma que dentro da função não está o nome dela com `( )`.", function () {   // a function with its own name inside: that line goes
        var re = /\b(?:let|const|var)\s+([\w$]+)\s*=\s*function\s*\([^)]*\)\s*\{/g, f;
        while ((f = re.exec(T.text))) {
          var open = f.index + f[0].length - 1, self = new RegExp("(^|[;{}\\n])([ \\t]*)" + T.esc(f[1]) + "\\s*\\(").exec(T.text.slice(open, T.close(open)));
          if (self) { var at = open + self.index + self[1].length + self[2].length; return T.cut(at, T.endOf(at)); }
        }
      });
    if (/Invalid left-hand side in assignment/.test(message))
      return "Do lado esquerdo do `=` tem de estar uma variável ou propriedade (`player.x = 10`).\n→ Para comparar, usa `===`.";
    return "";
  }

  function explain(message, options) {
    options = options || {};
    message = String(message || "").replace(/^Uncaught /, "");
    hintChange = [];
    var code = options.code || "";
    var isSyntax = /SyntaxError|Unexpected|missing .* (after|before)|Invalid or unexpected|has already been declared|unterminated|Illegal/i.test(message);
    try {
      return isSyntax ? syntax(message, code, options.line) : running(message, code, options.line, options.win);
    } catch (e) {
      return "";
    }
  }

  // Which messages are about brackets (the same ones that use bracketHint in syntax()).
  function isBracketMessage(message) {
    return !/Invalid or unexpected token/i.test(message) && /missing \) after argument list|expected '\)'|Unexpected end of input|end of script|missing \} |Unexpected token '?[)}\]]'?|unexpected token: '?[)}\]]|Unexpected token/i.test(message);
  }

  // A part of the line worth pointing at: "player .x", "player. x", "player x".
  function spotIn(src) {
    var m = /[\w$)\]]\s+\.\s*[\w$]|[\w$)\]]\.\s+[\w$]/.exec(src);
    if (m) return { col: m.index + 1, endCol: m.index + m[0].length + 1 };
    var two = /([A-Za-z_$][\w$]*)\s+([A-Za-z_$][\w$]*)/g;
    while ((m = two.exec(src))) {
      var before = src.slice(0, m.index);
      if (/[.\w$]$/.test(before) || /\.\s*$/.test(before) || isKeyword(m[1]) || isKeyword(m[2])) { two.lastIndex = m.index + m[1].length; continue; }
      return { col: m.index + 1, endCol: m.index + m[0].length + 1 };
    }
    return null;
  }

  /*  Where to point in the code, for the editor to mark it:
        fix:   the line to change { line, col?, endCol?, ghost?: "}", ghostBefore?: true }
               (ghost: a bracket to add, drawn faintly where it goes; ghostBefore: write it before the text of that line)
        open:  the bracket that opens the block { line, col } (or null)
      null when there is nothing to point at. */
  function marks(message, options) {
    options = options || {};
    message = String(message || "").replace(/^Uncaught /, "");
    var code = options.code || "", line = options.line || 0;
    try {
      var isSyntax = /SyntaxError|Unexpected|missing .* (after|before)|Invalid or unexpected|has already been declared|unterminated|Illegal/i.test(message);
      explain(message, options);
      var r = isSyntax && repaired(code);
      if (r) return repairMarks(code, r);
      var spot = isSyntax && line ? spotIn(lineOf(code, line)) : null;
      if (!line) return null;
      return { fix: spot ? { line: line, col: spot.col, endCol: spot.endCol } : { line: line }, open: null };
    } catch (e) {
      return null;
    }
  }

  // Functions that only work with an object before them: coin.getNewPosition(), player.isTouching(coin).
  var OBJECT_ONLY = ["getNewPosition", "isTouching", "touching", "getTouching", "setPosition", "setColor", "setImage",
                     "addScore", "loseLife", "isNear", "moveUp", "moveDown", "moveLeft", "moveRight", "blink",
                     "isBlinking", "animate", "stopAnimation", "staysOnScreen", "staysOnScreenX", "staysOnScreenY",
                     "isOnWallX", "isOnWallY"];
  // Names that exist without being created in the code.
  var GLOBALS = LIBRARY.concat(["window", "document", "random", "randomNum", "loop", "newList", "luck", "showMessage", "hideMessage",
                                "startFunction", "runFunction", "alert", "parseInt", "parseFloat", "Number", "String",
                                "Boolean", "setTimeout", "setInterval", "clearTimeout", "clearInterval", "JSON", "Object",
                                "Array", "NaN", "Infinity", "arguments"]);
  var NAME = "[A-Za-z_$][\\w$]*";

  // ---- The change that solves a tip or an error: [{ from, to, text }], places in the text of the code ----
  // The code with the changes made (the same code, if two of them touch the same place).
  function applied(code, edits) {
    var out = "", at = 0;
    var list = (edits || []).map(function (e, i) { return { from: e.from, to: e.to, text: e.text, i: i }; })
      .sort(function (a, b) { return a.from - b.from || a.to - b.to || a.i - b.i; });
    for (var n = 0; n < list.length; n++) {
      if (list[n].from < at) return code;
      out += code.slice(at, list[n].from) + list[n].text;
      at = list[n].to;
    }
    return out + code.slice(at);
  }
  /*  The same changes in whole lines, to draw them: the lines that go, and the ones that come after them.
      -> [{ from, to, text, edit }]   from, to: the old lines (to < from: none, only new ones after the line "to")
                                      text: the new ones ("" and gone: only old ones to take out); edit: { from, to, text } in the code */
  function hunks(code, edits) {
    var starts = [0], i;
    for (i = 0; i < code.length; i++) if (code[i] === "\n") starts.push(i + 1);
    function lineAt(index) { var n = 0; while (n + 1 < starts.length && starts[n + 1] <= index) n++; return n; }
    function endOf(n) { return n + 1 < starts.length ? starts[n + 1] - 1 : code.length; }
    var groups = [];
    (edits || []).slice().sort(function (a, b) { return a.from - b.from; }).forEach(function (e) {
      var a = lineAt(e.from), b = lineAt(e.to), last = groups[groups.length - 1];
      if (last && a <= last.b) { last.b = Math.max(last.b, b); last.edits.push(e); }
      else groups.push({ a: a, b: b, edits: [e] });
    });
    var out = [];
    groups.forEach(function (g) {
      var begin = starts[g.a], old = code.slice(begin, endOf(g.b)), from = g.a + 1;
      var neu = applied(old, g.edits.map(function (e) { return { from: e.from - begin, to: e.to - begin, text: e.text }; }));
      if (neu === old) return;
      var O = old.split("\n"), N = neu.split("\n");
      while (O.length && N.length && O[0] === N[0]) { O.shift(); N.shift(); from++; }
      while (O.length && N.length && O[O.length - 1] === N[N.length - 1]) { O.pop(); N.pop(); }
      var to = from + O.length - 1, last = out[out.length - 1];
      if (last && last.to + 1 === from && O.length && last.to >= last.from) { last.to = to; last.lines = last.lines.concat(N); }   // side by side: one drawing
      else out.push({ from: from, to: to, lines: N });
    });
    return out.map(function (h) {
      var text = h.lines.join("\n"), gone = !h.lines.length, edit;
      if (h.to < h.from) edit = h.to ? { from: endOf(h.to - 1), to: endOf(h.to - 1), text: "\n" + text } : { from: 0, to: 0, text: text + "\n" };
      else if (!gone) edit = { from: starts[h.from - 1], to: endOf(h.to - 1), text: text };
      else if (h.to < starts.length) edit = { from: starts[h.from - 1], to: starts[h.to], text: "" };
      else edit = { from: Math.max(0, starts[h.from - 1] - 1), to: code.length, text: "" };
      return { from: h.from, to: h.to, text: text, gone: gone, edit: edit };
    });
  }
  function syntaxError(code) { try { new Function(code); return ""; } catch (e) { return String(e); } }

  /*  Does the change of a tip (from lint) or of an error (from problems) solve it, without breaking anything else?
      The editor only offers the ones that do. */
  function solves(code, item) {
    if (!item || !item.edits || !item.edits.length) return false;
    var after = applied(code, item.edits), was = syntaxError(code), is = syntaxError(after);
    if (after === code || !was && is || item.tip && is && is !== was) return false;
    function times(list, same) { return list.filter(same).length; }
    if (item.tip) {   // the same tip, one time less, and nothing new that stops the game
      var same = function (w) { return w.message === item.message; }, stops = function (w) { return !!w.breaks; };
      var a = lint(code), b = lint(after);
      return times(b, same) < times(a, same) && times(b, stops) <= times(a, stops);
    }
    if (was) return !is || is !== was || !problems(after, [{ text: "Uncaught " + is, line: 0 }]).some(function (p) { return p.key === item.key && p.hint === item.hint; });
    if (/^place:/.test(item.key)) return misplaced(after).length < misplaced(code).length;
    var name = missingName(item.text);
    return !name || !problems(after, []).some(function (p) { return p.key === item.key; }) && (isFixed(item.text, after) || missingFunctions(code).length > missingFunctions(after).length);
  }

  // What the student will probably want to draw, from the name of the variable.
  function drawOf(name) {
    if (/coin|moeda/i.test(name)) return "Draw.circle({ position: \"random\", color: \"yellow\" })";
    if (/player/i.test(name)) return "Draw.square({ position: \"center\", color: \"blue\" })";
    return "Draw.square({ position: \"random\", color: \"red\" })";
  }

  /*  To write the changes: pieces of code to put in, take out, or move. Every one gives [{ from, to, text }], or null when it can't.
      (text: the code without strings and comments; the places are the same in both) */
  function tools(code) {
    var text = blank(code), T = { text: text };
    function esc(n) { return n.replace(/\$/g, "\\$"); }
    function lineStart(i) { return i > 0 ? code.lastIndexOf("\n", i - 1) + 1 : 0; }
    function lineEnd(i) { var k = code.indexOf("\n", i); return k < 0 ? code.length : k; }
    function indent(i) { return /^[ \t]*/.exec(code.slice(lineStart(i)))[0]; }
    function close(open) {   // the bracket that closes the one at open
      var pair = { "{": "}", "(": ")", "[": "]" }[text[open]], level = 0;
      for (var k = open; pair && k < text.length; k++) {
        if (text[k] === text[open]) level++;
        else if (text[k] === pair && --level === 0) return k;
      }
      return -1;
    }
    function opener(index) {   // the { of the block a place is in (-1: outside all of them)
      for (var k = index - 1, level = 0; k >= 0; k--) {
        if (text[k] === "}") level++;
        else if (text[k] === "{" && level-- === 0) return k;
      }
      return -1;
    }
    // The if a { belongs to: -> { from, a, b } (from: the word if; a, b: its question) | null
    function ifOf(open) {
      var b = text.slice(0, open).replace(/\s+$/, "").length - 1;
      if (text[b] !== ")") return null;
      for (var k = b, level = 0; k >= 0; k--) { if (text[k] === ")") level++; else if (text[k] === "(" && --level === 0) break; }
      var m = /\bif\s*$/.exec(text.slice(0, k));
      return m ? { from: m.index, a: k + 1, b: b } : null;
    }
    function trimmed(from, to) { while (to > from && /\s/.test(text[to - 1])) to--; return to; }
    function endOf(from) {   // where a statement ends: after its ; or }, or at the end of the line
      var level = 0, isIf = /^(?:if|else)\b/.test(text.slice(from, from + 5)), body = false;
      for (var k = from; k < text.length; k++) {
        var c = text[k];
        if (/[\[({]/.test(c)) { level++; if (c === "{") body = true; }
        else if (/[\])}]/.test(c)) {
          if (--level < 0) return trimmed(from, k);
          if (!level && c === "}" && isIf && !/^\s*else\b/.test(text.slice(k + 1, k + 200))) return k + 1;
        } else if (!level && c === ";") return k + 1;
        else if (!level && c === "\n" && !(isIf && !body) && !/^\s*[-+*\/.,)?:&|=%<>]/.test(text.slice(k, k + 200)) && !/[-+*\/=,.&|?:(]\s*$/.test(text.slice(from, k)))
          return trimmed(from, k);
      }
      return trimmed(from, text.length);
    }
    function startOf(index) {   // where the statement with this place begins
      for (var k = index - 1, level = 0; k >= 0; k--) {
        if (/[\])}]/.test(text[k])) { if (!level && text[k] === "}") break; level++; }
        else if (text[k] === "{") { if (!level) break; level--; }
        else if (/[\[(]/.test(text[k])) { if (level) level--; }   // loop(5, function...: the line around the ( )
        else if (!level && (text[k] === ";" || text[k] === "\n" && !/[-+*\/=,.&|?:(]\s*$/.test(text.slice(0, k)))) break;
      }
      k++;
      while (/\s/.test(text[k])) k++;
      return k;
    }
    function put(index, length, to) { return [{ from: index, to: index + length, text: to }]; }
    function cut(from, to) {   // the whole line, when there is nothing else on it
      var a = lineStart(from), b = lineEnd(to), alone = !code.slice(a, from).trim(), last = !text.slice(to, b).trim();
      if (alone && last) return [{ from: b < code.length ? a : Math.max(0, a - 1), to: Math.min(b + 1, code.length), text: "" }];
      if (last) while (from > a && /[ \t]/.test(code[from - 1])) from--;
      else while (/[ \t]/.test(code[to] || "")) to++;
      return [{ from: from, to: to, text: "" }];
    }
    // Some code with another indentation.
    function shifted(piece, was, now) {
      return piece.split("\n").map(function (l, i) {
        if (!l.trim()) return i ? "" : l;
        return now + (i ? l.slice(Math.min(was.length, /^[ \t]*/.exec(l)[0].length)) : l.replace(/^[ \t]+/, ""));
      }).join("\n");
    }
    // Lines at the end of a { block } (first: at the beginning).
    function inside(open, piece, first) {
      var shut = open < 0 ? -1 : close(open);
      if (shut < 0) return null;
      var outer = indent(open), body = code.slice(open + 1, shut), found = /\n([ \t]*)\S/.exec(body), inner = found && found[1].length > outer.length ? found[1] : outer + "  ";
      if (!body.trim() && body.indexOf("\n") < 0 && piece.indexOf("\n") < 0 && text.slice(shut + 1, lineEnd(shut)).trim()) return put(open + 1, shut - open - 1, " " + piece + " ");
      if (!body.trim()) return [{ from: open + 1, to: shut, text: "\n" + shifted(piece, "", inner) + "\n" + outer }];
      if (body.indexOf("\n") < 0) {   // { player.loseLife(); }
        if (piece.indexOf("\n") >= 0) return null;
        if (first) return put(open + 1, 0, " " + piece);
        var end = trimmed(open + 1, shut);
        return put(end, 0, (text[end - 1] === ";" || text[end - 1] === "}" ? " " : "; ") + piece);
      }
      if (first) return text.slice(open + 1, lineEnd(open)).trim() ? null : put(lineEnd(open), 0, "\n" + shifted(piece, "", inner));
      var k = shut;
      while (/\s/.test(code[k - 1])) k--;
      return put(lineEnd(k), 0, "\n" + shifted(piece, "", inner)).map(function (e) { if (e.from > shut) { e.from = e.to = k; } return e; });
    }
    // A line after a statement.
    function after(from, piece) {
      var end = endOf(from), semi = /[;}]/.test(text[end - 1]) ? "" : ";";
      if (text.slice(end, lineEnd(end)).trim()) return put(end, 0, semi + " " + piece);
      return put(lineEnd(end), 0, "\n" + shifted(piece, "", indent(from)));
    }
    function moved(from, to, into) { return into && cut(from, to).concat(into); }
    function all() {   // the changes together; null if one of them can't be made
      var out = [];
      for (var i = 0; i < arguments.length; i++) { if (!arguments[i]) return null; out = out.concat(arguments[i]); }
      return out;
    }
    function body(re) { var m = re.exec(text); return m ? m.index + m[0].length - 1 : -1; }
    var startOpen = body(/(?:\blet\s+start|\bgame\s*\.\s*start)\s*=\s*function\s*\([^)]*\)\s*\{/), runOpen = body(/(?:\blet\s+run|\bgame\s*\.\s*run)\s*=\s*function\s*\([^)]*\)\s*\{/);
    function inStart(piece, first) { return inside(startOpen, piece, first); }
    function inRun(piece) { return inside(runOpen, piece); }
    // In start(), after the line that creates an object and the ones about it (enemy.speedX = 2;).
    function afterCreated(name, piece) {
      var re = new RegExp("(^|[^.\\w$])" + esc(name) + "\\s*(?:\\.\\s*[\\w$]+\\s*)?=(?!=)\\s*(function\\b)?", "g"), m, at = -1;
      while ((m = re.exec(text))) { var i = m.index + m[1].length; if (!m[2] && startOpen >= 0 && opener(i) === startOpen && (at >= 0 || /^[\w$]+\s*=/.test(text.slice(i)))) at = i; }
      return at < 0 ? inStart(piece) : after(startOf(at), piece);
    }
    function functionOpen(name) { return body(new RegExp("\\b(?:let|const|var)\\s+" + esc(name) + "\\s*=\\s*function\\s*\\([^)]*\\)\\s*\\{")); }
    // A name everywhere in the code (not player.name, nor name: in an object).
    function rename(name, to, from, until) {
      var re = new RegExp("(^|[^.\\w$])" + esc(name) + "(?![\\w$])(?!\\s*:(?!:))", "g"), m, out = [];
      while ((m = re.exec(text))) { var i = m.index + m[1].length; re.lastIndex = i + name.length; if (i >= (from || 0) && i < (until || code.length)) out.push({ from: i, to: i + name.length, text: to }); }
      return out.length ? out : null;
    }
    function lineFrom(line) { for (var i = 0, n = 1; n < line; n++) { i = code.indexOf("\n", i) + 1; if (!i) return code.length; } return i; }
    function onLine(line, re, to) {   // a change on one line, like replace()
      var a = lineFrom(line), old = code.slice(a, lineEnd(a)), neu = old.replace(re, to);
      return neu === old ? null : [{ from: a, to: a + old.length, text: neu }];
    }
    // up: function () { ... }, in a Keyboard.onHold({ ... }): -> the changes that take a key out
    function entryEnd(at) {
      for (var k = text.indexOf(":", at) + 1, level = 0; k < text.length; k++) {
        if (/[\[({]/.test(text[k])) level++;
        else if (/[\])}]/.test(text[k]) && --level < 0 || !level && text[k] === ",") return trimmed(at, k);
      }
      return -1;
    }
    function cutEntry(at) {
      var end = entryEnd(at), comma = /^\s*,/.exec(text.slice(end)), from = at;
      if (end < 0) return null;
      if (comma) return cut(from, end + comma[0].length);
      var before = /,\s*$/.exec(text.slice(0, at));
      return all(cut(from, end), before ? put(before.index, 1, "") : []);
    }
    function addKey(piece) {
      var open = body(/\bKeyboard\s*\.\s*(?:onHold|onDown|onKeyDown)\s*\(\s*\{/), shut = open < 0 ? -1 : close(open);
      if (shut < 0) return null;
      var end = trimmed(open + 1, shut), comma = text[end - 1] === "," || end === open + 1 ? [] : put(end, 0, ",");
      var more = inside(open, piece);
      if (!comma.length || !more || more[0].from !== end) return all(comma, more);
      return put(end, 0, "," + more[0].text);
    }
    var mine = { esc: esc, lineStart: lineStart, lineEnd: lineEnd, indent: indent, close: close, opener: opener, ifOf: ifOf, endOf: endOf, startOf: startOf, put: put, cut: cut,
                 shifted: shifted, inside: inside, after: after, moved: moved, all: all, startOpen: startOpen, runOpen: runOpen, inStart: inStart, inRun: inRun,
                 afterCreated: afterCreated, functionOpen: functionOpen, rename: rename, lineFrom: lineFrom, onLine: onLine, entryEnd: entryEnd, cutEntry: cutEntry, addKey: addKey };
    for (var k in mine) T[k] = mine[k];
    return T;
  }

  // ---- The same function twice: pasted from the guides when there was already one ----
  /*  The statements of some code (a place in T.text), each with what is inside it.
      object: the keys of a Keyboard.onHold({ ... }).
      -> [{ from, to, key, body: { open, shut, items, object } | null, params }] */
  function statements(T, from, to, object) {
    var out = [], text = T.text, i = from;
    while (i < to) {
      if (/[\s;,]/.test(text[i])) { i++; continue; }
      var end = object ? T.entryEnd(i) : T.endOf(i);
      end = Math.min(end, to);
      if (end <= i) { i++; continue; }
      out.push(statement(T, i, end));
      i = end;
    }
    return out;
  }
  function statement(T, from, to) {
    var src = T.text.slice(from, to), s = { from: from, to: to, body: null, params: [] };
    var m = /^(?:if\s*\(.*\)|(?:(?:let|const|var)\s+)?[\w$.]+\s*=\s*function\s*\(([^()]*)\)|loop\s*\([^{}]*\bfunction\s*\([^()]*\)|[\w$]+\s*:\s*function\s*\([^()]*\)|Keyboard\s*\.\s*on\w+\s*\()\s*\{/.exec(src);
    if (m) {
      var open = from + m[0].length - 1, shut = T.close(open);
      if (shut >= 0 && /^[\s);,]*$/.test(text_(T, shut + 1, to)))
        s.body = { open: open, shut: shut, object: /^Keyboard/.test(m[0]), items: statements(T, open + 1, shut, /^Keyboard/.test(m[0])) };
      if (m[1]) s.params = m[1].split(",").map(function (p) { return p.trim(); }).filter(Boolean);
      s.head = m[0].slice(0, -1);
    }
    s.key = statementKey(src, s);
    return s;
  }
  function text_(T, a, b) { return T.text.slice(a, b); }
  // What a statement is about, whatever the numbers, the texts and the names of its ( ): the same in the student's function and in the one of the guide.
  function plain(s) { return s.replace(/\s+/g, "").replace(/[;,]+$/, "").replace(/(^|[^\w$])coins(?![\w$])/g, "$1coin").replace(/(^|[^\w$])enemies(?![\w$])/g, "$1enemy"); }
  function condition(c) {
    var m = /^(!?[\w$]+\.(?:isOnWall|staysOnScreen)\w*)\(/.exec(c = plain(c));
    return m ? m[1] : c.replace(/[<>]=?|===?/g, "~").replace(/(^|[^\w$])\d[\d.]*/g, "$10");
  }
  function statementKey(src, s) {
    var t = plain(src), m;
    if ((m = /^if\(/.exec(t))) return "if:" + questions(src).join("&&");
    if ((m = /^(?:let|const|var)([\w$]+)=function\b/.exec(t))) return "fn:" + m[1];
    if ((m = /^(?:let|const|var)([\w$]+)/.exec(t.replace(/^(let|const|var)/, "$1")))) return "let:" + m[1];
    if ((m = /^Keyboard\.(on\w+)\(\{/.exec(t))) return "keys:" + m[1];
    if ((m = /^([\w$]+):/.exec(t))) return "key:" + m[1];
    if (/^loop\(/.test(t)) return "loop:" + ((/([\w$]+)\.add\(/.exec(t) || [])[1] || "");
    if (/^(?:(?:player\d?\.getTouching\(coin\)|coin)\.getNewPosition\(\)|coin\.remove\(player\d?\.getTouching\(coin\)\)|coin\.position=(?:coin\.)?getNewPosition\(\))$/.test(t)) return "newplace";
    if (/^(?:player\.addScore|Game\.score\.add)\(/.test(t)) return "score";
    if ((m = /^([\w$.]+)[-+*\/]?=(?!=)/.exec(t))) return m[1] + "=";
    if ((m = /^([\w$.]+)\(Draw\./.exec(t))) return m[1] + "(Draw";
    return t.replace(/(["'`])[^"'`]*\1/g, "\"\"").replace(/(^|[^\w$])\d[\d.]*/g, "$10");
  }
  // if (a && b) -> ["a", "b"]
  function questions(src) {
    var at = src.indexOf("("), level = 0, parts = [], begin = at + 1;
    for (var k = at; k < src.length; k++) {
      if (src[k] === "(") level++;
      else if (src[k] === ")" && --level === 0) { parts.push(src.slice(begin, k)); break; }
      else if (level === 1 && src.substr(k, 2) === "&&") { parts.push(src.slice(begin, k)); begin = k + 2; k++; }
    }
    return parts.map(condition);
  }
  // Everything inside a statement, with the questions it is inside of: [{ s, when: ["player.isTouching(coin)"] }]
  function everything(s, when, out) {
    out = out || [];
    (s.body ? s.body.items : []).forEach(function (it) {
      out.push({ s: it, when: when || [] });
      everything(it, (when || []).concat(/^if:/.test(it.key) ? it.key.slice(3).split("&&") : []), out);
    });
    return out;
  }
  // A statement with the numbers, the colours and the texts of the guides: between this one and another, the other one is the student's.
  var AS_IN_GUIDE = /\.addScore\(1\)|\* 1\.1$|\.blink\(1000\)|\.lives = 3$|\.speed[XY] = [123]$|"GAME OVER"|"GANHASTE!"|^speed = [458]$|\{ position: "center", color: "blue" \}|\{ position: "center" \}|Game\.width - 80, y: 50|radius: 10|"sprites\/(?:characters\/(?:pacman|ghosts\/blinky|robot\/blue)|items\/(?:apple|fruits\/cherries))/;
  /*  Two functions (or Keyboard.onHold, or player.move) that are the same one: the first with what only the other has.
      The structure is the one of the version with more questions (the newer step of the guide); the values are the student's.
      -> { edits, added: ["player.addScore(1);"], base: 1 | 2 (the version that gives the structure) } | null: they are two different things */
  function joined(code, T, A, B) {
    if (!A.body || !B.body) return null;
    var within = B.from > A.from && B.to < A.to;      // pasted inside the first one
    if (within) A = without(A, B);
    var a = everything(A), b = everything(B), deeperA = 0, deeperB = 0, same = 0;
    function leaf(x) { return !/^if:/.test(x.s.key); }
    function inAll(x, y) { return x.every(function (q) { return y.indexOf(q) >= 0; }); }
    a.filter(leaf).forEach(function (x) {
      var twin = b.filter(function (y) { return y.s.key === x.s.key; })[0];
      if (!twin) return;
      same++;
      var up = inAll(x.when, twin.when), down = inAll(twin.when, x.when);
      if (up && !down) deeperB++;
      else if (down && !up) deeperA++;
      else if (!up) { deeperA++; deeperB++; }
    });
    a.forEach(function (x) {
      var twin = !leaf(x) && b.filter(function (y) { return y.s.key === x.s.key; })[0];
      if (!twin) return;
      same++;
      if (!deeperA && !deeperB && twin.when.length !== x.when.length) { if (twin.when.length > x.when.length) deeperB++; else deeperA++; }
    });
    if (deeperA && deeperB) return null;
    if (!same && a.length && b.length && !/^(?:fn:(?:run|start)|keys:\w+)$/.test(A.key)) return null;
    function locals(list) { return list.filter(function (x) { return /^let:/.test(x.s.key); }).length; }
    var base = deeperB || !deeperA && locals(b) > locals(a) ? B : A, other = base === A ? B : A, edits = [], added = [], slots = [], bad = false;
    var all = base === A ? a : b, rest = base === A ? b : a;
    function find(key, body) {
      return body && body.items.filter(function (it) { return it.key === key; })[0] || (all.filter(function (x) { return x.s.key === key; })[0] || {}).s;
    }
    // (x, y) in one and (xSpeed, ySpeed) in the other
    function renamed(src, from, to) {
      from.forEach(function (p, i) { if (to[i] && to[i] !== p) src = src.replace(new RegExp("(^|[^.\\w$])" + T.esc(p) + "(?![\\w$])", "g"), "$1" + to[i]); });
      return src;
    }
    function words(s) { return code.slice(s.from, s.to).replace(/\s+/g, " ").replace(/;$/, ""); }
    // The same statement in the two: which one stays?
    function choose(mine, its, params) {
      var m = words(mine), i = renamed(words(its), params.its, params.mine), list = "";
      if (m === i) return;
      ["coins", "enemies"].forEach(function (l) { var re = new RegExp("\\b" + l + "\\b"); if (re.test(m) !== re.test(i) || (mine.key === "newplace" && l === "coins")) list = l; });
      var take = false, ask = /^if:/.test(mine.key);
      if (mine.body && !ask) return;
      if (list && /^(?:if:|newplace)/.test(mine.key)) {
        function rank(w) { return /\.remove\(/.test(w) ? 3 : new RegExp("\\b" + list + "\\b").test(w) ? 2 : 1; }   // the list is the next step of the guide
        var local = all.concat(rest).some(function (x) { return /^let:coin$/.test(x.s.key); });
        take = !(local && mine.key === "newplace") && rank(i) > rank(m);
      } else if (/\bDraw\./.test(m)) {
        var pictures = [m, i].map(function (w) { return /Draw\.image/.test(w); });
        take = pictures[0] !== pictures[1] ? pictures[1] : AS_IN_GUIDE.test(m) !== AS_IN_GUIDE.test(i) ? AS_IN_GUIDE.test(m) : base === B;
      }
      else if (!ask && !params.mine.length) take = AS_IN_GUIDE.test(m) ? !AS_IN_GUIDE.test(i) || base === B : base === B && !AS_IN_GUIDE.test(i);   // the student's numbers and texts
      if (!take) return;
      if (ask) {   // only the question
        var q = /^if\s*\(/.exec(T.text.slice(mine.from)), r = /^if\s*\(/.exec(T.text.slice(its.from));
        var qe = mine.body ? mine.body.open : -1, re = its.body ? its.body.open : -1;
        if (qe < 0 || re < 0 || !q || !r) return;
        edits.push({ from: mine.from, to: qe, text: renamed(code.slice(its.from, re), params.its, params.mine) });
      } else edits.push({ from: mine.from, to: mine.to, text: T.shifted(renamed(code.slice(its.from, its.to), params.its, params.mine), T.indent(its.from), T.indent(mine.from)).replace(/^\s+/, "") });
    }
    function add(body, items, n, params) {   // the statement n of items is missing in body: beside its neighbours
      var it = items[n], anchor = null, before = false, k;
      function here(x) { var f = body.items.filter(function (y) { return y.key === x.key; }); return f[f.length - 1]; }
      for (k = n - 1; k >= 0 && !anchor; k--) anchor = here(items[k]);
      // (after player = ..., and also after the lines about the player)
      var about = anchor && (/^([\w$]+)=$/.exec(anchor.key) || [])[1];
      if (about && it.key.indexOf(about + ".") !== 0) for (k = body.items.indexOf(anchor) + 1; k < body.items.length && body.items[k].key.indexOf(about + ".") === 0; k++) anchor = body.items[k];
      for (k = n + 1; k < items.length && !anchor; k++) { anchor = here(items[k]); before = !!anchor; }
      var slot = slots.filter(function (s) { return s.body === body && s.anchor === anchor && s.before === before; })[0];
      if (!slot) slots.push(slot = { body: body, anchor: anchor, before: before, pieces: [] });
      var src = renamed(code.slice(it.from, it.to), params.its, params.mine), was = T.indent(it.from);
      if (!body.object && !/[;}]$/.test(src)) src += ";";
      slot.pieces.push({ src: src, was: was });
      var name = words(it);
      added.push(it.body ? /^key:/.test(it.key) ? it.key.slice(4) + ": ..." : name.slice(0, name.indexOf("{")).trim() + " { ... }" + (/^loop/.test(it.key) ? ")" : "") : name);
    }
    function walk(body, items, params) {
      items.forEach(function (it, n) {
        var mine = find(it.key, body);
        if (mine) {
          choose(mine, it, params);
          if (it.body && mine.body) walk(mine.body, it.body.items, { mine: params.mine.concat(mine.params), its: params.its.concat(it.params) });
          else if (it.body && it.body.items.length) bad = true;
          return;
        }
        if (/^if:/.test(it.key)) {
          var inner = everything(it).filter(leaf), known = inner.filter(function (x) { return find(x.s.key, null); });
          if (known.length && known.length < inner.length) { bad = true; return; }
          if (known.length || !inner.length) return;        // (the same thing, asked in another way)
        }
        // "toca e acaba" became "toca e perde uma vida"
        if (/^Game\.gameOver\(/.test(it.key) && all.some(function (x) { return /\.(?:loseLife|setPosition)\(/.test(x.s.key); })) return;
        if (/\.loseLife\(/.test(it.key) && all.some(function (x) { return /\.setPosition\(/.test(x.s.key); })) { bad = true; return; }
        if (/\.loseLife\(/.test(it.key) && all.some(function (x) { return /^Game\.gameOver\(/.test(x.s.key) && !x.when.some(function (w) { return /\.lives/.test(w); }); })) { bad = true; return; }
        add(body, items, n, params);
      });
    }
    walk(base.body, other.body.items, { mine: base.params, its: other.params });
    if (bad) return null;
    slots.forEach(function (s) {
      var shut = s.body.shut, open = s.body.open, one = code.slice(open, shut).indexOf("\n") < 0;
      var pad = s.anchor ? T.indent(s.anchor.from) : T.indent(open) + "  ";
      function lines(end) { return s.pieces.map(function (p) { return T.shifted(p.src, p.was, pad) + end; }); }
      if (!s.anchor) {   // nothing in common: at the end
        var empty = !s.body.items.length, last = s.body.items[s.body.items.length - 1];
        if (empty) {
          var keep = /^[ \t]*\/\/(?! \.\.\.| the rule)/m.test(code.slice(open + 1, shut)) ? code.slice(open + 1, shut).replace(/\s+$/, "") : "";
          edits.push({ from: open + 1, to: shut, text: keep + "\n" + lines(s.body.object ? "," : "").join("\n").replace(/,$/, s.body.object ? "" : ",") + "\n" + T.indent(open) });
          return;
        }
        s.anchor = last; pad = T.indent(last.from);
        if (one) pad = T.indent(open) + "  ";
      }
      var at = s.before ? s.anchor.from : s.anchor.to, text;
      if (one && !s.body.object) {   // { player.move(speed, 0); }
        text = s.pieces.map(function (p) { return p.src; }).join(" ");
        if (text.indexOf("\n") >= 0) { bad = true; return; }
        if (s.before) edits.push({ from: at, to: at, text: text + " " });
        else edits.push({ from: at, to: at, text: (/[;}]/.test(T.text[at - 1]) ? " " : "; ") + text });
        return;
      }
      if (s.before) { edits.push({ from: at, to: at, text: lines(s.body.object ? "," : "").join("\n").replace(/^[ \t]+/, "") + "\n" + pad }); return; }
      if (s.body.object) {
        var comma = /^\s*,/.exec(T.text.slice(at, shut));
        if (comma) { at += comma[0].length; edits.push({ from: T.lineEnd(at), to: T.lineEnd(at), text: "\n" + lines(",").join("\n") }); }
        else { edits.push({ from: at, to: at, text: "," }); var e = Math.min(T.lineEnd(at), shut); if (e === shut) e = at; edits.push({ from: e, to: e, text: "\n" + lines(",").join("\n").replace(/,$/, "") }); }
        return;
      }
      if (!/[;}]/.test(T.text[at - 1])) edits.push({ from: at, to: at, text: ";" });
      var le = T.text.slice(at, T.lineEnd(at)).trim() ? at : T.lineEnd(at);
      edits.push({ from: le, to: le, text: "\n" + lines("").join("\n") });
    });
    if (bad) return null;
    // "// ... up, down, enter ...": the guide's way to say "the rest of yours"
    if (base === A) code.slice(A.from, A.to).replace(/^[ \t]*\/\/ \.\.\.[^\n]*\n/gm, function (l, at) { if (!(within && A.from + at >= B.from && A.from + at < B.to) && !edits.some(function (e) { return e.from < A.from + at + l.length && e.to >= A.from + at; })) edits.push({ from: A.from + at, to: A.from + at + l.length, text: "" }); });
    var gone = within && base === A && edits.some(function (e) { return e.from <= B.from && e.to >= B.to; }) ? [] : T.cut(B.from, B.to);   // (the first one was empty: what was inside it goes)
    if (within && base === B) edits = edits.filter(function (e) { return e.to <= B.to; });
    if (base === A) return { edits: edits.concat(gone), added: added, base: 1, changed: edits.length };
    var piece = applied(code.slice(B.from, B.to), edits.map(function (e) { return { from: e.from - B.from, to: e.to - B.from, text: e.text }; }));
    piece = piece.split("\n").filter(function (l) { return !/^\s*\/\/ \.\.\./.test(l); }).join("\n");
    return { edits: [{ from: A.from, to: A.to, text: T.shifted(piece, T.indent(B.from), T.indent(A.from)).replace(/^\s+/, "") }].concat(within ? [] : T.cut(B.from, B.to)), added: added, base: 2, changed: 1 };
  }
  // A statement as it would be without another one that is inside it.
  function without(s, gone) {
    var out = {}; for (var k in s) out[k] = s[k];
    if (s.body) { out.body = {}; for (k in s.body) out.body[k] = s.body[k]; out.body.items = s.body.items.filter(function (it) { return it.from !== gone.from; }).map(function (it) { return without(it, gone); }); }
    return out;
  }
  /*  The functions written twice (or more) outside the others, and a Keyboard.onHold with the same keys as another one.
      inside: the second one is inside another function (the same one, or run()...): no error, but it never runs.
      -> [{ name, what: "fn" | "keys", inside, first, again (lines), join }] */
  function twice(code) {
    var T = tools(code), seen = {}, out = [];
    if (brackets(code)) return out;
    var all = statements(T, 0, T.text.length, false);
    all.forEach(function (s) {
      if (!/^(?:fn|keys):/.test(s.key) || !s.body) return;
      var before = seen[s.key];
      if (!before) { seen[s.key] = s; return; }
      var keys = /^keys:/.test(s.key);
      if (keys && !s.body.items.some(function (k) { return before.body.items.some(function (x) { return x.key === k.key; }); })) return;
      out.push({ name: keys ? "Keyboard." + s.key.slice(5) : s.key.slice(3), what: keys ? "keys" : "fn", first: before, again: s,
                 firstLine: T.text.slice(0, before.from).split("\n").length, line: T.text.slice(0, s.from).split("\n").length, join: joined(code, T, before, s) });
    });
    all.forEach(function (top) {
      everything(top).forEach(function (x) {
        var first = /^fn:/.test(x.s.key) && x.s.body && seen[x.s.key];
        if (first) out.push({ name: x.s.key.slice(3), what: "fn", inside: (/^fn:(.*)/.exec(top.key) || [])[1] || "outra", first: first, again: x.s,
                              firstLine: T.text.slice(0, first.from).split("\n").length, line: T.text.slice(0, x.s.from).split("\n").length, join: joined(code, T, first, x.s) });
      });
    });
    return out;
  }
  // What to do with the two: j from joined(), the lines of each one; a: "a" função, "o" Keyboard.onHold
  function joinSays(j, first, again, a) {
    var A = a.toUpperCase(), list = j.added.slice(0, 3).map(function (x) { return "`" + x + "`"; }).join(", ") + (j.added.length > 3 ? "..." : "");
    if (j.base === 2) return A + " da linha " + again + " é " + a + " mais complet" + a + ": põe-n" + a + " no lugar d" + a + " outr" + a + " (linha " + first + ")" + (list ? ", com o que já tinhas (" + list + ")" : "") + ".";
    if (!j.changed) return A + " da linha " + first + " já tem tudo: apaga " + a + " da linha " + again + ".";
    return (list ? "Junta " + (a === "a" ? "à" : "ao") + " da linha " + first + " só o que falta (" + list + ")" : "Atualiza " + a + " da linha " + first) + ", e apaga " + a + " da linha " + again + ".";
  }
  function twiceHint(d) {
    var why = d.what === "keys" ? "Tens dois `" + d.name + "` com as mesmas teclas (linhas " + d.firstLine + " e " + d.line + "): cada tecla faz tudo duas vezes."
      : d.inside ? "Na linha " + d.line + " há outra função `" + d.name + "`, dentro da `" + d.inside + "`: essa nunca corre."
      : "A função `" + d.name + "` está escrita duas vezes: na linha " + d.firstLine + " e na linha " + d.line + ".";
    return why + "\n→ " + (d.join ? joinSays(d.join, d.firstLine, d.line, d.what === "keys" ? "o" : "a")
      : "Se são a mesma, fica só com uma. Se são duas coisas diferentes, muda o nome " + (d.what === "keys" ? "das teclas" : "da segunda") + ".");
  }
  /*  Pieces of the guide pasted loose (outside the functions, or directly in start() and run()) when the function they are
      from is already there: to take out, or to put in that function; not to write that function again.
      -> [{ key, at, to (places), line, last (lines), why, todo, edits, anchor, calls? }]   calls: the function that is called outside */
  function misplaced(code) {
    if (MISPLACED.code === code) return MISPLACED.list;
    var T = tools(code), text = T.text, out = [], fns = {}, handled = {};
    MISPLACED = { code: code, list: out };
    if (brackets(code)) return out;
    var tops = statements(T, 0, text.length, false);
    tops.forEach(function (s) { if (/^fn:/.test(s.key) && s.body && !fns[s.key.slice(3)]) fns[s.key.slice(3)] = s; });
    var start = fns.start, run = fns.run, rules = [];   // the functions of the game rules
    Object.keys(fns).forEach(function (n) { if (n !== "start" && n !== "run") rules.push({ name: n, s: fns[n], all: everything(fns[n]) }); });
    if (!start) return out;
    function lineAt(i) { return text.slice(0, i).split("\n").length; }
    function words(s) { return code.slice(s.from, s.to).replace(/\s+/g, " ").replace(/;$/, ""); }
    function short(s) { var w = words(s); return s.body ? w.slice(0, w.indexOf("{")).trim() + " { ... }" : w; }
    function say(s, why, todo, edits, anchor, more) {
      if (handled[s.from]) return;
      handled[s.from] = true;
      var w = { key: "place:" + s.key, at: s.from, to: s.to, line: lineAt(s.from), last: lineAt(s.to), why: why, todo: todo, edits: edits || [], anchor: anchor };
      for (var k in more) w[k] = more[k];
      out.push(w);
    }
    // the two are the same statement: in the place of the first one, the one that is the student's
    function better(first, again) {
      var a = words(first), b = words(again), pa = /Draw\.image/.test(a), pb = /Draw\.image/.test(b);
      return pa !== pb ? pb : AS_IN_GUIDE.test(a) !== AS_IN_GUIDE.test(b) ? AS_IN_GUIDE.test(a) : true;
    }
    function one(first, again) {
      if (words(first) === words(again) || !better(first, again)) return T.cut(again.from, again.to);
      var src = T.shifted(code.slice(again.from, again.to), T.indent(again.from), T.indent(first.from)).replace(/^\s+/, "");
      return T.put(first.from, first.to - first.from, /;$/.test(src) ? src : src + ";").concat(T.cut(again.from, again.to));
    }
    function oneSays(first, again) {
      return words(first) === words(again) || !better(first, again) ? "Apaga a linha " + lineAt(again.from) + "." : "Fica só com a linha " + lineAt(again.from) + ", no lugar da linha " + lineAt(first.from) + ".";
    }
    var made = {};
    start.body.items.forEach(function (it) { if (!made[it.key]) made[it.key] = it; });
    function look(s, where) {
      var m, w = short(s), line, twin;
      // player.move = function ... again
      if (/\.move=$/.test(s.key) && s.body) {
        twin = made[s.key];
        if (!twin || twin.from === s.from || !twin.body) return;
        var j = joined(code, T, twin, s), name = s.key.slice(0, -1);
        say(s, "A função `" + name + "` está escrita duas vezes: na linha " + lineAt(twin.from) + " e na linha " + lineAt(s.from) + ".",
            j ? joinSays(j, lineAt(twin.from), lineAt(s.from), "a") : "Fica só com uma, dentro do `start()`.", j && j.edits, "move-walls");
        return;
      }
      // player = Draw...;   enemy.speedX = 2;   again
      if ((m = /^([\w$]+)=$/.exec(s.key)) && /=\s*Draw\s*\./.test(text.slice(s.from, s.to)) || (m = /^([\w$]+)\.(?:speed[XY]|lives|score)=$/.exec(s.key)) && where !== "run" && /=\s*-?\d/.test(text.slice(s.from, s.to))) {
        twin = made[s.key];
        if (!twin || twin.from === s.from) return;
        var draw = /^[\w$]+=$/.test(s.key);
        if (draw && !/=\s*Draw\s*\./.test(text.slice(twin.from, twin.to))) return;
        if (!draw && where === "start" && words(twin) !== words(s)) return;      // (speedX twice: the other tip asks if it was speedY)
        if (draw) {   // with the lines about it that come after:   enemy.speedX = 2;
          var group = [s], list = where === "outside" ? tops : where === "start" ? start.body.items : run.body.items;
          for (var g = list.indexOf(s) + 1; g < list.length && list[g].key.indexOf(m[1] + ".") === 0 && !list[g].body; g++) if (!made[list[g].key] || made[list[g].key].from < s.from || where !== "start") group.push(list[g]);
          var keep = words(twin) !== words(s) && better(twin, s), all = [], a0 = lineAt(s.from), b0 = lineAt(group[group.length - 1].from), these = a0 === b0 ? "a linha " + a0 : "as linhas " + a0 + " a " + b0;
          if (group.length > 1) {
            group.forEach(function (x) {
              var first = x === s ? twin : made[x.key];
              if (!first || first.from === x.from) all = all && (where === "start" ? all : (T.moved(x.from, x.to, T.after(twin.from, words(x) + ";")) || []).concat(all));
              else all = all.concat(keep ? T.put(first.from, first.to - first.from, T.shifted(code.slice(x.from, x.to), T.indent(x.from), T.indent(first.from)).replace(/^\s+/, "").replace(/;?$/, ";")) : [], T.cut(x.from, x.to));
            });
            say(s, "O `" + m[1] + "` é criado duas vezes (linhas " + lineAt(twin.from) + " e " + a0 + ")" + (where === "run" ? ", e a `run` cria sempre mais." : ": um deles fica parado no ecrã, ou desaparece."),
                keep ? "Fica só com " + these + ", no lugar das do `start()`." : "Apaga " + these + ".", all, "objetos-criar", { last: b0 });
            group.forEach(function (x) { handled[x.from] = true; });
            return;
          }
        }
        say(s, draw ? "O `" + m[1] + "` é criado duas vezes (linhas " + lineAt(twin.from) + " e " + lineAt(s.from) + ")" + (where === "run" ? ", e a `run` cria sempre mais." : ": um deles fica parado no ecrã, ou desaparece.")
            : "Já dás um valor a `" + s.key.slice(0, -1) + "` no `start()`, na linha " + lineAt(twin.from) + (where === "outside" ? ", e esta linha está fora das funções." : "."), oneSays(twin, s), one(twin, s), draw ? "objetos-criar" : "enemy");
        return;
      }
      // if (player.isTouching(coin)) { ... }   that is already in catchCoin
      if (/^if:/.test(s.key) && s.body && /\.(?:isTouching|isOnWall[XY]?)\b/.test(s.key)) {
        var found = null;
        rules.forEach(function (r) { r.all.forEach(function (x) { if (!found && x.s.key === s.key && x.s.body) found = { r: r, s: x.s }; }); });
        if (!found) return;
        var k = joined(code, T, found.s, s), L = lineAt(found.s.from);
        say(s, (where === "outside" ? "Este `if` está fora das funções" : where === "run" ? "Este `if` corre duas vezes" : "No `start()`, este `if` só corre uma vez") + ": já o tens na função `" + found.r.name + "` (linha " + L + ").",
            !k ? "Passa para lá o que falta, e apaga este." : !k.changed ? "Apaga este." : k.added.length ? "Junta lá só o que falta (" + k.added.slice(0, 3).map(function (a) { return "`" + a + "`"; }).join(", ") + (k.added.length > 3 ? "..." : "") + "), e apaga este." : "Atualiza o da linha " + L + ", e apaga este.",
            k && k.edits, stepOf(found.r.name));
        return;
      }
      // coin.getNewPosition();   player.addScore(1);   Game.gameOver("GAME OVER");
      if (!s.body && (s.key === "newplace" || s.key === "score" || /^(?:player\.(?:loseLife|blink)|Game\.gameOver)\(/.test(s.key))) {
        var touch = null, who = /^(?:newplace|score)$/.test(s.key) ? /isTouching\(coin\)/ : /isTouching\(enemy\)/, has = null;
        rules.forEach(function (r) { r.all.forEach(function (x) { if (!touch && /^if:/.test(x.s.key) && who.test(x.s.key) && x.s.body) touch = { r: r, s: x.s }; }); });
        if (!touch) return;
        has = everything(touch.s).filter(function (x) { return x.s.key === s.key || /^Game\.gameOver/.test(s.key) && /\.loseLife\(/.test(x.s.key); })[0];
        say(s, where === "outside" ? "`" + w + "` está fora das funções: corre uma vez, antes de o jogo começar." : where === "run" ? "No `run()`, `" + w + "` corre 60 vezes por segundo, sem perguntar nada." : "No `start()`, `" + w + "` só corre uma vez, quando o jogo começa.",
            has ? "A tua `" + touch.r.name + "` já trata disso (linha " + lineAt(has.s.from) + "): apaga esta linha." : "Passa esta linha para a tua `" + touch.r.name + "`, dentro do `if` da linha " + lineAt(touch.s.from) + ".",
            has ? T.cut(s.from, s.to) : T.moved(s.from, s.to, T.inside(touch.s.body.open, words(s) + ";")), stepOf(touch.r.name));
        return;
      }
      // catchCoin();   outside of run()
      if (where !== "run" && run && !s.body && (m = /^([\w$]+)\([\w$]*\)$/.exec(plain(text.slice(s.from, s.to)))) && fns[m[1]] && !/^(?:start|run)$/.test(m[1]) &&
          (where === "outside" || everything(fns[m[1]]).some(function (x) { return /\.(?:isTouching|isOnWall)/.test(x.s.key); }))) {
        var there = run.body.items.some(function (x) { return x.key === s.key; });
        if (where === "start" && !there) return;
        say(s, where === "outside" ? "Chamas `" + w + "` fora das funções: corre uma vez, antes de o `start()` criar os objetos." : "No `start()`, `" + w + "` só corre uma vez, quando o jogo começa.",
            there ? "Já a chamas no `run()`: apaga a linha " + lineAt(s.from) + "." : "Passa a linha " + lineAt(s.from) + " para dentro do `run()`.", there ? T.cut(s.from, s.to) : T.moved(s.from, s.to, T.inRun(words(s) + ";")), "game-run", { calls: fns[m[1]] });
        return;
      }
      // player.x = player.x + xSpeed;   xSpeed is only in player.move
      var inner = null;
      [].concat(start.body.items, rules.map(function (r) { return r.s; })).forEach(function (f) {
        if (!inner && f.body && f.from !== s.from) f.params.forEach(function (p) { if (!inner && new RegExp("(^|[^.\\w$])" + T.esc(p) + "(?![\\w$])").test(text.slice(s.from, s.to)) && !new RegExp("\\b(?:let|const|var)\\s+" + T.esc(p) + "\\b").test(text)) inner = { f: f, p: p }; });
      });
      if (inner && !/^(?:fn:|keys:)/.test(s.key) && !/\.move=$/.test(s.key)) {
        var fname = /^fn:/.test(inner.f.key) ? inner.f.key.slice(3) : inner.f.key.slice(0, -1);
        twin = everything(inner.f).filter(function (x) { return x.s.key === s.key; })[0];
        line = lineAt(inner.f.from);
        say(s, "`" + inner.p + "` só existe dentro da `" + fname + "` (linha " + line + ").", twin ? "Já tens lá esta linha (" + lineAt(twin.s.from) + "): apaga esta." : "Esta linha é para pôr lá dentro.",
            twin ? twin.s.body && s.body ? (joined(code, T, twin.s, s) || { edits: T.cut(s.from, s.to) }).edits : T.cut(s.from, s.to) : null, /\.move$/.test(fname) ? "move-walls" : "funcoes", { missing: inner.p });
        return;
      }
      // player.score = 0;   in run()
      if (where === "run" && (m = /^([\w$]+)\.score=$/.exec(s.key)) && /=\s*\d/.test(text.slice(s.from, s.to)))
        say(s, "A `run` corre 60 vezes por segundo: os pontos voltam sempre ao mesmo número.", made[s.key] ? "Já tens esta linha no `start()` (" + lineAt(made[s.key].from) + "): apaga esta." : "Põe esta linha no `start()`.", made[s.key] ? T.cut(s.from, s.to) : T.moved(s.from, s.to, T.afterCreated(m[1], words(s) + ";")), "points");
      // enemies.add(enemy);   outside: enemy is created in start()
      if (where === "outside" && (m = /^([\w$]+)\.add\(([\w$]+)\)$/.exec(text.slice(s.from, s.to).replace(/[\s;]/g, ""))) && made[m[2] + "="])
        say(s, "`" + w + "` está fora das funções: o `" + m[2] + "` só é criado no `start()`.", "Põe esta linha no `start()`, depois de criares o `" + m[2] + "`.", T.moved(s.from, s.to, T.afterCreated(m[2], words(s) + ";")), "list");
      // player.move(0, -speed);   outside: it is what a key does
      if (where === "outside" && /^[\w$]+\.move\(/.test(s.key))
        say(s, "`" + w + "` está fora das funções: corre uma vez, antes de o jogo começar.", "Esta linha é o que uma tecla faz: põe-na no `Keyboard.onHold`, dentro da tecla que queres.", null, "keys");
      if (where === "outside" && made.hasOwnProperty((/^([\w$]+)\./.exec(s.key) || [])[1] + "=") && /\.(?:animate|setPosition|setColor|stopAnimation|hide|show)\(/.test(s.key))
        say(s, "`" + w + "` está fora das funções: corre antes de o `start()` criar o objeto.", "Põe esta linha no `start()`, depois de criares o `" + s.key.split(".")[0] + "`.", T.moved(s.from, s.to, T.afterCreated(s.key.split(".")[0], words(s) + ";")), "objeto-funcoes");
    }
    tops.forEach(function (s) { if (!/^(?:fn|let|keys|loop):/.test(s.key)) look(s, "outside"); });
    start.body.items.forEach(function (s) { look(s, "start"); });
    if (run) run.body.items.forEach(function (s) { look(s, "run"); });
    // let coin;   again, inside a function
    [start].concat(run ? [run] : []).forEach(function (f) {
      f.body.items.forEach(function (s) {
        var m = /^let:([\w$]+)$/.exec(s.key), top = m && tops.filter(function (t) { return t.key === s.key; })[0], src = text.slice(s.from, s.to);
        if (top && (!/=/.test(src) || /=\s*newList\s*\(\s*\)/.test(src) && /=\s*newList/.test(text.slice(top.from, top.to))))
          say(s, "Já criaste `" + m[1] + "` no topo, na linha " + lineAt(top.from) + ". Aqui dentro crias outra, só desta função.", "Apaga a linha " + lineAt(s.from) + ".", T.cut(s.from, s.to), "variaveis-topo");
      });
    });
    return out;
  }
  var MISPLACED = { code: null, list: [] };

  /*  Things to look at while typing (not errors: the code may run), underlined in yellow:
        - spaces around the dot ("player .x", "player. x")
        - a function declared but never called (catchCoin, without catchCoin() in run)
        - an empty function or if; a variable never used, or never given a value
        - Draw.circle(...) not kept in a variable; "coin, getNewPosition()" (a comma for a dot)
        - getNewPosition() without its object; a misspelt function (isTouchig) or word (funcion)
        - code outside the functions that uses an object only created inside start()
        - a line with only a name ("coin"), which does nothing
      -> [{ line, col, endCol, message, tip, edits, breaks? }]: message for the console, tip a friendlier version (the editor's 💡 panel);
         edits: the change that solves it (see applied), or [] when it is the student who decides;
         breaks: this one stops the game (see problems(), below) */
  function lint(code) {
    var T = tools(code), text = T.text, out = [], put = T.put;
    var lineStarts = [0], i, m;
    for (i = 0; i < text.length; i++) if (text[i] === "\n") lineStarts.push(i + 1);
    function place(index) {
      var lo = 0, hi = lineStarts.length - 1;
      while (lo < hi) { var mid = (lo + hi + 1) >> 1; if (lineStarts[mid] <= index) lo = mid; else hi = mid - 1; }
      return { line: lo + 1, col: index - lineStarts[lo] + 1 };
    }
    var flagged = {};
    // tip: the same, said in a friendlier way ({line} becomes the line number; \n starts a new paragraph).
    // anchor: in DOCS, the step of the documentation that helps (-> doc: { page, hash, label }).
    // fix: the change that solves it, drawn in the code when the student asks: [{ from, to, text }], or a function that gives them.
    function add(index, length, message, tip, anchor, breaks, fix) {
      var p = place(index), key = p.line + ":" + message;
      if (flagged[key]) return;
      flagged[key] = true;
      out.push({ line: p.line, col: p.col, endCol: p.col + Math.max(1, length), message: message,
                 tip: (tip || message).replace(/\{line\}/g, p.line), doc: docOf(anchor), breaks: breaks || null, edits: change(fix) });
    }
    function change(fix) { try { return (typeof fix === "function" ? fix() : fix) || []; } catch (e) { return []; } }   // (no change: the tip stays)
    function called(name) { return new RegExp("(^|[^.\\w$])" + T.esc(name) + "\\b"); }
    // The object a function is asked to, when it was not written: coin.getNewPosition(), enemy.isOnWallX(...), player.isTouching(...).
    function ownerFor(fn, index) {
      var arg = new RegExp("^[^()]*\\(\\s*(" + NAME + ")\\s*\\.").exec(text.slice(index));
      if (/^(isOnWall|staysOnScreen)/.test(fn) && arg) return arg[1];
      if (/^isOnWall/.test(fn)) return "enemy";
      if (fn !== "getNewPosition") return "player";
      var list = objectLists(text).filter(function (l) { return /^coin/i.test(l); })[0];
      return list && !called("coin").test(text) ? "player.getTouching(" + list + ")" : "coin";
    }
    // What the player touches in this place: from the name of the function (catchCoin, touchEnemy).
    function touchedAt(index, who) {
      var open = T.opener(index), name = "";
      for (; open >= 0 && !name; open = T.opener(open)) name = (/([\w$]+)\s*=\s*function\s*\([^)]*\)\s*$/.exec(text.slice(0, open)) || [])[1] || "";
      var coins = objectLists(text).concat(["coins", "coin"]), enemies = objectLists(text).concat(["enemies", "enemy"]);
      function pick(list, re) { return list.filter(function (n) { return re.test(n) && n !== who && new RegExp("(^|[^.\\w$])" + T.esc(n) + "\\s*=(?!=)|\\blet\\s+" + T.esc(n) + "\\b").test(text); })[0] || ""; }
      if (who === "enemy") return "player";
      return /coin|moeda/i.test(name) ? pick(coins, /coin|moeda/i) : pick(enemies, /enem|inimig/i) || pick(coins, /coin|moeda/i);
    }
    // What a function is for, from its name: to finish "Escreve catchCoin(); dentro do run() para o jogo ..."
    function purpose(name) {
      if (/coin|moeda/i.test(name)) return "verificar constantemente se o player tocou em alguma moeda!";
      if (/bounce|wall|parede/i.test(name)) return "verificar constantemente se o inimigo bateu na parede!";
      if (/enemy|inimigo/i.test(name)) return "verificar constantemente se o player tocou no inimigo!";
      if (/screen|ecra/i.test(name)) return "verificar constantemente se o player está dentro do ecrã!";
      if (/move|mexe/i.test(name)) return "mexer sempre que for preciso!";
      return "a chamar 60 vezes por segundo!";
    }
    // How deep in { } each character is (0 = outside every function and object).
    var depth = [], d = 0;
    for (i = 0; i < text.length; i++) { depth[i] = d; if (text[i] === "{") d++; else if (text[i] === "}") d = Math.max(0, d - 1); }
    function count(re) { var n = 0; re.lastIndex = 0; while (re.exec(text)) n++; return n; }
    function matchClose(index, open, close) {   // index of the bracket that closes the one at index
      var level = 0;
      for (var k = index; k < text.length; k++) {
        if (text[k] === open) level++;
        else if (text[k] === close && --level === 0) return k;
      }
      return -1;
    }
    var newApi = /\bgame\s*\.\s*run\s*=/.test(text);
    var runName = /\blet\s+run\s*=/.test(text) ? "run()" : newApi ? "game.run" : "";
    var startName = newApi ? "game.start" : "start()";

    // Spaces around the dot.
    var re = /([A-Za-z_$][\w$]*|[)\]])(\s*)\.(\s*)([A-Za-z_$][\w$]*)/g;
    while ((m = re.exec(text))) {
      if ((!m[2] && !m[3]) || /^\d/.test(m[1]) || /\n/.test(m[2] + m[3])) continue;
      add(m.index, m[0].length, "Tira os espaços à volta do ponto: `" + m[1] + "." + m[4] + "`.",
          "Na linha {line} há espaços à volta do ponto.\nEscreve tudo junto: `" + m[1] + "." + m[4] + "`.", "objetos-js", null, put(m.index, m[0].length, m[1] + "." + m[4]));
    }

    // What the code declares: let name = ..., with or without a value, and if it is a function.
    var decls = [], declared = {};
    re = new RegExp("\\b(?:let|const|var)\\s+(" + NAME + ")\\s*(=\\s*(function\\b|\\([^)]*\\)\\s*=>)?)?", "g");
    while ((m = re.exec(text))) {
      var at = m.index + m[0].indexOf(m[1], 3);
      var after = m[2] && !m[3] ? /^\s*([A-Za-z]+)/.exec(text.slice(m.index + m[0].length)) : null;
      var typoFn = !!(after && after[1] !== "function" && closest(after[1], ["function"]));   // let catchCoin = funcion() {...}
      decls.push({ name: m[1], at: at, value: !!m[2], fn: !!m[3], typoFn: typoFn, depth: depth[m.index], end: m.index + m[0].length, from: m.index });
      declared[m[1]] = true;
    }
    re = new RegExp("\\bfunction\\s+(" + NAME + ")", "g");
    while ((m = re.exec(text))) declared[m[1]] = true;
    // Parameters: function (x, y) { ... }
    re = /\bfunction\b[^(]*\(([^)]*)\)/g;
    while ((m = re.exec(text))) m[1].split(",").forEach(function (p) { p = p.trim(); if (p) declared[p] = true; });
    // Methods the code adds to objects: player.move = function ...
    var ownMethods = {};
    re = new RegExp("\\.\\s*(" + NAME + ")\\s*=\\s*function\\b", "g");
    while ((m = re.exec(text))) ownMethods[m[1]] = true;

    // A function written inside another one, and called from outside of it.
    function calledOutside(v) {
      var open = blockOf(v.at).open, close = open >= 0 ? matchClose(open, "{", "}") : -1, c;
      if (close < 0) return false;
      var call = new RegExp("(^|[^.\\w$])" + v.name.replace(/\$/g, "\\$") + "\\s*\\(", "g");
      while ((c = call.exec(text))) if (c.index < open || c.index > close) return true;
      return false;
    }

    // A variable that is never used: what it was probably for, and the change (use it, create it, or take it out).
    function unused(v) {
      var wrong = "Criaste `" + v.name + "`, mas nunca a usas.", tip = "Criaste a variável `" + v.name + "` na linha {line}, mas nunca a usas!", anchor = "variaveis", fix = null;
      var end = T.endOf(v.from), alone = !/,/.test(text.slice(v.from, end).replace(/\([^()]*\)|\{[^{}]*\}/g, "")), made = /^\s*(Draw\b|newList\b|\[|\{)/.test(text.slice(v.end));
      function out() { return alone && T.cut(v.from, end); }
      if (/score|point|ponto/i.test(v.name)) {
        tip += "\nO objeto `player` já tem um score: podes usar a função `player.addScore(1)` para adicionar um ponto, e apagar esta linha."; anchor = "points"; fix = out;
      } else if (/live|vida/i.test(v.name)) {
        tip += "\nO objeto `player` já pode ter vidas: `player.lives = 3;` e `player.loseLife();`."; anchor = "lives";
        fix = function () { return T.all(out(), /\.\s*lives\s*=(?!=)/.test(text) ? [] : T.afterCreated("player", "player.lives = " + (parseInt(text.slice(v.end), 10) || 3) + ";")); };
      } else if (/speed/i.test(v.name)) {
        anchor = "speed";
        // player.move(5, 0): the numbers it should take the place of.
        var numbers = [], mv, re = /\.\s*move\s*\(\s*-?\s*(\d+(?:\.\d+)?)\s*,\s*-?\s*(\d+(?:\.\d+)?)\s*\)/g;
        while (v.value && (mv = re.exec(text))) [mv[1], mv[2]].forEach(function (n, i) {
          if (!parseFloat(n) || /^x/i.test(v.name) && i || /^y/i.test(v.name) && !i) return;
          var at = mv.index + (i ? mv[0].lastIndexOf(n) : mv[0].indexOf(n));
          numbers = numbers.concat(put(at, n.length, v.name));
        });
        if (numbers.length || v.value && !/\bKeyboard\b/.test(text)) {
          wrong += " Usa-a em vez do número: `player.move(" + v.name + ", 0)`.";
          tip += "\nUsa-a em vez do número, por exemplo `player.move(" + v.name + ", 0)`: assim mudas a velocidade num sítio só.";
          fix = numbers;
        } else { tip += "\nSe não precisas dela, apaga esta linha."; fix = out; }
      } else if (!v.value && /^(enemy|coin|player|inimigo|moeda)\d*$/i.test(v.name) && T.startOpen >= 0) {
        tip += "\nNo `" + startName + "`, cria o objeto: `" + v.name + " = Draw." + (/coin|moeda/i.test(v.name) ? "circle" : "square") + "(...);`.";
        anchor = /coin|moeda/i.test(v.name) ? "coin" : /player/i.test(v.name) ? "variaveis" : "enemy";
        fix = function () { return T.inStart(v.name + " = " + drawOf(v.name) + ";"); };
      } else if (!made) { tip += "\nSe não precisas dela, apaga esta linha."; fix = out; }
      add(v.at, v.name.length, wrong, tip, anchor, null, fix);
    }
    // A function taken out of the other one it is in.
    function movedOut(name, names) {
      var o = !brackets(code) && takenOut(name, code, names.filter(function (n) { return n !== name; }));
      return o && editsFor(code, [{ after: placeFor(code, "functions"), text: o.text, cut: o.cut }]);
    }

    // coin.getNewPosition() -> player.getTouching(coins).getNewPosition(), player.isTouching(coin) -> player.isTouching(coins)
    function toList(name, list, from) {
      var re = new RegExp("(^|[^.\\w$])" + T.esc(name) + "(?![\\w$])(\\s*\\.)?", "g"), u, changes = [];
      re.lastIndex = from;
      while ((u = re.exec(text))) changes = changes.concat(put(u.index + u[1].length, name.length, u[2] ? "player.getTouching(" + list + ")" : list));
      return changes;
    }

    // A Draw.circle(...) that is not kept, with a variable waiting for it: one tip for both (below), not "never gets a value".
    var unkept = /(^|[;{}\n])[ \t]*Draw\s*\.\s*[A-Za-z_$][\w$]*\s*\(/.test(text);
    var waiting = null;
    decls.forEach(function (v) {
      if (!waiting && !v.fn && !v.value && count(new RegExp("(^|[^.\\w$])" + v.name.replace(/\$/g, "\\$") + "\\s*=(?!=)", "g")) === 0) waiting = v.name;
    });
    decls.forEach(function (v) {
      if (v.typoFn || /^[ \t]*[^\s;,=]/.test(text.slice(v.at + v.name.length))) return;   // "funcion" already says what is wrong; "let speed 4": the error does
      var uses = count(new RegExp("(^|[^.\\w$])" + v.name.replace(/\$/g, "\\$") + "\\b(?!\\s*:)", "g")) - 1;
      var assigned = count(new RegExp("(^|[^.\\w$])" + v.name.replace(/\$/g, "\\$") + "\\s*=(?!=)", "g")) > 0;
      var two = v.fn && v.depth > 0 && twice(code).filter(function (t) { return t.inside && t.again.from === v.from; })[0];
      if (two) {
        var says = twiceHint(two).split("\n→ ");
        add(v.at, v.name.length, says[0] + " " + says[1], says[0] + "\n" + says[1], stepOf(v.name), null, two.join && two.join.edits);
        return;
      }
      if (v.fn && v.depth > 0 && uses > 0 && calledOutside(v)) {
        add(v.at, v.name.length, "`" + v.name + "` está dentro de outra função: fora dela não existe. Tira-a de lá e põe-na " + inSection(code, "functions", "ao lado das outras") + ".",
            "A função `" + v.name + "` (linha {line}) está dentro de outra função, e fora dela não existe.\nTira-a de lá e põe-na " + inSection(code, "functions", "ao lado das outras") + ".", "funcoes", { key: "fn:" + v.name, name: v.name });
        return;
      }
      if (v.fn) {
        // The body of the function: empty?
        var open = text.indexOf("{", v.end), close = open >= 0 ? matchClose(open, "{", "}") : -1;
        var empty = close > open && !text.slice(open + 1, close).trim();
        if (v.name === "start" || v.name === "run") return;
        if (uses <= 0 && !empty) {
          if (v.depth > 0)
            add(v.at, v.name.length, "`" + v.name + "` está dentro de outra função: declara-a fora, ao lado das outras.",
                "A função `" + v.name + "` (linha {line}) está dentro de outra função.\nDeclara-a fora, ao lado das outras.", "funcoes", null, function () { return movedOut(v.name, []); });
          var msg = "Declaraste `" + v.name + "`, mas nunca a chamas: assim não corre.";
          var tip = "Declaraste a função `" + v.name + "` na linha {line}, mas nunca a chamas: assim não corre.";
          msg += runName ? " Para correr sempre, escreve `" + v.name + "();` dentro do `" + runName + "`." : " Chama-a com `" + v.name + "();`.";
          tip += runName ? "\nEscreve `" + v.name + "();` dentro do `" + runName + "` para o jogo " + purpose(v.name) : "\nChama-a com `" + v.name + "();`.";
          add(v.at, v.name.length, msg, tip, stepOf(v.name), null, function () { return v.depth === 0 && /^\s*\(\s*\)/.test(text.slice(v.end)) && T.inRun(v.name + "();"); });
        }
        if (empty) add(v.at, v.name.length, "A função `" + v.name + "` ainda está vazia: escreve entre `{ }` o que ela faz.",
                       "A função `" + v.name + "` (linha {line}) ainda está vazia.\nEscreve dentro de `{ }` o que ela deve fazer.", stepOf(v.name));
        return;
      }
      if (uses <= 0 && v.depth > 1 && /^\s*Draw\s*\./.test(text.slice(v.end)) && objectLists(text).length) {
        var into = objectLists(text)[0];
        add(v.at, v.name.length, "`" + v.name + "` é criado, mas não entra na lista: a seguir, escreve `" + into + ".add(" + v.name + ");`.",
            "Na linha {line} crias `" + v.name + "`, mas não o juntas à lista.\nA seguir, escreve `" + into + ".add(" + v.name + ");`.", "list", null, function () { return T.after(v.from, into + ".add(" + v.name + ");"); });
      } else if (uses <= 0) {
        unused(v);
      } else if (!v.value && !assigned && new RegExp("\\b" + v.name.replace(/\$/g, "\\$") + "\\s*\\.\\s*add\\s*\\(").test(text)) {
        add(v.at, v.name.length, "`" + v.name + "` ainda não é uma lista: escreve `let " + v.name + " = newList();`.",
            "Na linha {line}, `" + v.name + "` ainda está vazia.\nPara lhe juntares coisas com `add`, tem de ser uma lista: `let " + v.name + " = newList();`.", "list", null, put(v.at + v.name.length, 0, " = newList()"));
      } else if (!v.value && !assigned && listsIn(text).indexOf(v.name + "s") >= 0) {
        add(v.at, v.name.length, "Já não precisas de `" + v.name + "`: agora usas a lista `" + v.name + "s`.",
            "A variável `" + v.name + "` (linha {line}) é a antiga: agora está tudo na lista `" + v.name + "s`.\nApaga o `let " + v.name + ";` e, nas funções, troca `" + v.name + "` por `" + v.name + "s`.", "list", null, function () { return T.all(T.cut(v.from, T.endOf(v.from)), toList(v.name, v.name + "s", v.at + v.name.length)); });
      } else if (!v.value && !assigned && !(unkept && v.name === waiting) && !/^\s*function\b/.test(text.slice(v.end))) {
        // An object (player.x, isTouching(player)) or a number (player.x + speed)?
        var q = T.esc(v.name), asObject = new RegExp("(^|[^.\\w$])" + q + "\\s*\\.|[tT]ouching\\s*\\(\\s*" + q + "\\s*\\)").test(text) || /^(enem|coin|player|inimig|moeda)/i.test(v.name);
        var example = asObject ? v.name + " = Draw." + (/enem|inimig|player/i.test(v.name) ? "square" : "circle") + "();" : "let " + v.name + " = " + (/score|point|pont|count|conta/i.test(v.name) ? 0 : 4) + ";";
        add(v.at, v.name.length, "`" + v.name + "` nunca recebe um valor: falta `" + v.name + " = ...`, por exemplo `" + example + "`" + (asObject ? " no `" + startName + "`." : "."),
            "A variável `" + v.name + "` (linha {line}) está sempre vazia: nunca lhe dás um valor.\n" + (asObject ? "No `" + startName + "`, escreve por exemplo `" : "Dá-lhe logo um número, por exemplo `") +
            example + "`.", /coin/i.test(v.name) ? "coin" : /enem/i.test(v.name) ? "enemy" : "variaveis", null, function () {
              if (!asObject) return put(v.at + v.name.length, 0, example.slice(4 + v.name.length, -1));
              var line = v.name + " = " + (/enem|inimig|player|coin|moeda/i.test(v.name) ? drawOf(v.name) : "Draw.circle({ position: \"random\" })") + ";";
              // (before the other lines of start that already use it)
              return T.inStart(line, T.startOpen >= 0 && called(v.name).test(text.slice(T.startOpen, T.close(T.startOpen))));
            });
      }
    });
    // A variable without a value, to suggest for "Draw.circle(...)" that is not kept.
    var empties = decls.filter(function (v) {
      return !v.fn && !v.value && count(new RegExp("(^|[^.\\w$])" + v.name.replace(/\$/g, "\\$") + "\\s*=(?!=)", "g")) === 0;
    });

    // Draw.circle(...) on its own: drawn, but nothing to move it with later.
    // (Only when a variable is waiting for it: a drawing just for show doesn't need one.)
    re = /(^|[;{}\n])([ \t]*)(Draw\s*\.\s*([A-Za-z_$][\w$]*))\s*\(/g;
    while (empties.length && (m = re.exec(text))) {
      var where = m.index + m[1].length + m[2].length, holder = empties[0].name;
      add(where, m[3].length, "Este `Draw." + m[4] + "(...)` não fica guardado numa variável: escreve `" + holder + " = Draw." + m[4] +
          "(...)` para lhe poderes mexer depois.",
          "O `Draw." + m[4] + "(...)` da linha {line} desenha, mas não fica guardado em nenhuma variável.\nEscreve `" + holder + " = Draw." + m[4] +
          "(...)` para lhe poderes mexer depois!", /coin/i.test(holder) ? "coin" : /enem/i.test(holder) ? "enemy" : "variaveis", null, put(where, 0, holder + " = "));
    }

    // "coin, getNewPosition()": a comma where the dot goes.
    var commaAt = {};
    re = new RegExp("(^|[;{}\\n])([ \\t]*)(" + NAME + ")\\s*,\\s*(" + NAME + ")\\s*\\(", "g");
    while ((m = re.exec(text))) {
      if (METHODS.indexOf(m[4]) < 0) continue;
      commaAt[place(m.index + m[1].length + m[2].length).line] = true;
      add(m.index + m[1].length + m[2].length, m[0].length - m[1].length - m[2].length,
          "Aqui há uma vírgula: para usar a função do `" + m[3] + "`, é com um ponto: `" + m[3] + "." + m[4] + "()`.",
          "Na linha {line} há uma vírgula onde devia estar um ponto.\nPara usar a função do `" + m[3] + "`, escreve `" + m[3] + "." + m[4] + "()`.", "objeto-funcoes", null,
          put(m.index + m[1].length + m[2].length, m[0].length - m[1].length - m[2].length, m[3] + "." + m[4] + "("));
    }

    // getNewPosition() without an object before it.
    re = new RegExp("(^|[^.\\w$\\s])(\\s*)(" + OBJECT_ONLY.join("|") + ")\\s*\\(", "g");
    while ((m = re.exec(text))) {
      if (declared[m[3]] || /function\s*$/.test(text.slice(0, m.index + m[1].length))) continue;
      if (m[1] === "!" && /\.\s*$/.test(text.slice(0, m.index))) continue;   // player.!isBlinking(): the error says it
      if (commaAt[place(m.index + m[1].length).line]) continue;   // already: "a comma where the dot goes"
      var whoAt = m.index + m[1].length + m[2].length, who = ownerFor(m[3], whoAt);
      add(m.index + m[1].length + m[2].length, m[3].length, "`" + m[3] + "()` é uma função de um objeto: diz de qual, com um ponto, como em `" +
          who + "." + m[3] + "()`.",
          "Na linha {line}, `" + m[3] + "()` precisa de saber de que objeto é.\nEscreve o objeto antes, com um ponto: `" + who + "." + m[3] + "()`.", "objeto-funcoes", null, called(who.split(".")[0]).test(text) ? put(whoAt, 0, who + ".") : null);
    }

    // player.isTouchig(coin): a function name with a typo.
    re = new RegExp("(" + NAME + ")\\s*\\.\\s*(" + NAME + ")\\s*\\(", "g");
    while ((m = re.exec(text))) {
      if (["Game", "Draw", "Keyboard", "console", "Math", "score", "JSON", "Object", "Array", "document", "window", "game"].indexOf(m[1]) >= 0) continue;
      if (METHODS.indexOf(m[2]) >= 0 || ownMethods[m[2]]) continue;
      var near = closest(m[2], METHODS);
      if (near) add(m.index + m[0].indexOf(m[2], m[1].length), m[2].length, "Não existe `" + m[2] + "`: querias dizer `" + near + "`?",
                    "Na linha {line} escreveste `" + m[2] + "`, mas essa função não existe.\nQuerias escrever `" + near + "`?", "ref-objects", null, put(m.index + m[0].indexOf(m[2], m[1].length), m[2].length, near));
    }

    // funcion, retrun...: a word of JavaScript with a typo.
    re = new RegExp("(^|[^.\\w$])(" + NAME + ")", "g");
    while ((m = re.exec(text))) {
      var w = m[2];
      if (w.length < 5 || isKeyword(w) || declared[w] || GLOBALS.indexOf(w) >= 0) continue;
      if (/^\s*:/.test(text.slice(m.index + m[0].length))) continue;   // a name in an object: { left: ... }
      var kw = closest(w, ["function", "return", "false", "while", "typeof"]);
      if (kw && w.toLowerCase() !== kw) add(m.index + m[1].length, w.length, "Não existe `" + w + "`: querias dizer `" + kw + "`?",
                                            "Na linha {line} escreveste `" + w + "`.\nQuerias escrever `" + kw + "`?", "funcoes", null, put(m.index + m[1].length, w.length, kw));
    }

    // Code outside the functions using an object that start() creates: it runs before start(), when it is still empty.
    var later = decls.filter(function (v) {
      if (v.fn || v.value || v.depth > 0) return false;
      var as = new RegExp("(^|[^.\\w$])" + v.name.replace(/\$/g, "\\$") + "\\s*=(?!=)", "g"), a, inside = false;
      while ((a = as.exec(text))) { if (depth[a.index + a[1].length] > 0) inside = true; else return false; }
      return inside;
    });
    later.forEach(function (v) {
      var use = new RegExp("(^|[^.\\w$])" + v.name.replace(/\$/g, "\\$") + "\\s*\\.", "g"), u;
      while ((u = use.exec(text))) {
        var idx = u.index + u[1].length;
        if (depth[idx] !== 0) continue;
        var ln = place(idx).line, lineText = text.slice(lineStarts[ln - 1]).split("\n")[0];
        var first = lineText.search(/\S/);
        var about = T.startOpen >= 0 && new RegExp("^\\s*" + T.esc(v.name) + "\\s*\\.\\s*" + NAME + "\\s*=(?!=)").test(lineText);   // enemy.speedX = 3;
        if (about) add(lineStarts[ln - 1] + first, lineText.trim().length, "Esta linha está fora das funções: corre logo ao abrir o jogo, antes de o `" + startName + "` criar o `" + v.name + "`. Põe-na dentro do `" + startName + "`, depois de criares o `" + v.name + "`.",
            "A linha {line} está fora das funções: corre logo ao abrir o jogo, antes de o `" + startName + "` criar o `" + v.name + "`.\nPõe-na dentro do `" + startName + "`, depois de criares o `" + v.name + "`.", /^enem/i.test(v.name) ? "enemy" : "regras", null, function () {
              var a = lineStarts[ln - 1] + first, b = T.endOf(a);
              return T.moved(a, b, T.afterCreated(v.name, T.shifted(code.slice(a, b), T.indent(a), "")));
            });
        else add(lineStarts[ln - 1] + first, lineText.trim().length, "Este código está fora das funções: corre uma vez, logo ao abrir o jogo, antes de o `" +
            startName + "` criar o `" + v.name + "`. Põe-no dentro de uma função" + (runName ? ", chamada no `" + runName + "`." : "."),
            "A linha {line} está fora das funções: corre logo ao abrir o jogo, antes de o `" + startName + "` criar o `" + v.name + "`.\n" +
            "Põe-na dentro de uma função" + (runName ? " e chama essa função no `" + runName + "`." : "."), (ruleFor(lineText) || { anchor: "regras" }).anchor, null, function () {
              var a = lineStarts[ln - 1] + first, b = T.endOf(a), rule = ruleFor(text.slice(a, b));
              if (/^if\b/.test(text.slice(a)) && rule && T.runOpen >= 0) {
                if (declared[rule.fn]) return T.moved(a, b, T.inside(T.functionOpen(rule.fn), T.shifted(code.slice(a, b), T.indent(a), "")));
                return T.all(put(a, b - a, "let " + rule.fn + " = function () {\n" + T.shifted(code.slice(a, b), T.indent(a), "  ") + "\n};"), T.inRun(rule.fn + "();"));
              }
            });
      }
    });

    // An empty if.
    re = /\bif\s*\(/g;
    while ((m = re.exec(text))) {
      var pClose = matchClose(text.indexOf("(", m.index), "(", ")");
      if (pClose < 0) continue;
      var rest = text.slice(pClose + 1), b = /^\s*\{(\s*)\}/.exec(rest);
      if (!b) continue;
      // "if (...) { } player.x = ...": the line that should be inside came after the }.
      var from = pClose + 1 + b[0].length, left = /^(\s*)([^\s};][^\n]*)/.exec(text.slice(from));
      var lost = left && code.substr(from + left[1].length, left[2].length).trim();   // from the code itself: text has no strings
      if (lost && /^(if|else|let|const|var|function)\b/.test(lost)) lost = "";
      var ifOpen = text.indexOf("{", pClose), ask = text.slice(text.indexOf("(", m.index) + 1, pClose).trim(), outIf = T.ifOf(T.opener(m.index));
      if (outIf && text.slice(outIf.a, outIf.b).trim() === ask) {   // the same question, inside itself
        add(m.index, 2, "Este `if` está vazio, e faz a mesma pergunta do `if` onde está: apaga-o.",
            "O `if` da linha {line} está vazio, e faz a mesma pergunta do `if` onde está.\nJá não é preciso: apaga-o.", "if", null, T.cut(m.index, from));
        continue;
      }
      // Game.restart(); if (Game.isGameOver) { }: the line came before.
      var over = /^Game\s*\.\s*isGameOver$/.test(ask), prior = over && !lost && /Game\s*\.\s*restart\s*\(\s*\)\s*;?\s*$/.exec(text.slice(0, m.index));
      var strayFrom = lost ? from + left[1].length : prior ? prior.index : -1, strayTo = strayFrom < 0 ? -1 : T.endOf(strayFrom), stray = strayFrom < 0 ? "" : code.slice(strayFrom, strayTo);
      var one = stray.split("\n")[0], where2 = prior ? "está antes do `if`" : "ficou depois do `}`";
      add(m.index, 2, "Este `if` está vazio: escreve entre `{ }` o que acontece quando a pergunta dá `true`." +
                 (stray ? " A linha `" + one + "` " + where2 + ": põe-na lá dentro." : ""),
                 "O `if` da linha {line} está vazio.\n" + (stray ? "A linha `" + one + "` " + where2 + ", por isso corre sempre. Põe-na entre as `{ }`." :
                 "Escreve dentro de `{ }` o código que deve correr apenas quando a pergunta dá `true`" + (over ? ": `Game.restart();`." : ".")), "if", null, function () {
                   return stray ? T.moved(strayFrom, strayTo, T.inside(ifOpen, T.shifted(stray, T.indent(strayFrom), ""))) : over && T.inside(ifOpen, "Game.restart();");
                 });
    }

    // A line with only a name: it does nothing.
    var lines = text.split("\n");
    lines.forEach(function (t, k) {
      var only = new RegExp("^\\s*(" + NAME + ")\\s*;?\\s*$").exec(t);
      if (!only || isKeyword(only[1])) return;
      var prev = k > 0 ? lines.slice(0, k).join("\n").replace(/\s+$/, "") : "";
      if (/[-+*\/%=<>!&|?:,.(\[]$/.test(prev)) return;   // the end of an expression that started above
      if (decls.some(function (v) { return v.fn && v.name === only[1]; })) {
        add(lineStarts[k] + t.search(/\S/), only[1].length, "Faltam os `( )` para chamar a função: escreve `" + only[1] + "();`.",
            "Na linha {line}, `" + only[1] + "` sozinha não corre.\nPara chamar a função, escreve `" + only[1] + "();`.", "funcoes", null, put(lineStarts[k] + t.search(/\S/) + only[1].length, 0, "()"));
        return;
      }
      var nameAt = lineStarts[k] + t.search(/\S/), jump = /coin|moeda/i.test(only[1]) && listsIn(text).indexOf(only[1]) < 0 && depth[nameAt] > 0 && T.opener(nameAt) !== T.startOpen;
      add(nameAt, only[1].length, "Esta linha só tem `" + only[1] + "`: sozinha não faz nada.",
          "A linha {line} só tem `" + only[1] + "`: sozinha não faz nada.\n" +
          (jump ? "Querias usar uma função dela, com um ponto? Por exemplo `" + only[1] + ".getNewPosition();`." : "Se não precisas dela, apaga-a."),
          declared[only[1]] ? "objeto-funcoes" : "variaveis", null, jump ? put(nameAt, t.trim().length, only[1] + ".getNewPosition();") : T.cut(nameAt, nameAt + t.trim().length));
    });

    // ---- Session 2: walls, the enemy, game over ----
    // What a { block } belongs to: "if", "else", "function" (with its name, if any) or "".
    function blockOf(index) {
      var lvl = 0, k;
      for (k = index - 1; k >= 0; k--) {
        if (text[k] === "}") lvl++;
        else if (text[k] === "{") { if (lvl === 0) break; lvl--; }
      }
      if (k < 0) return { kind: "", open: -1 };
      var head = text.slice(0, k).replace(/\s+$/, "");
      if (/\belse$/.test(head)) return { kind: "else", open: k };
      if (head.charAt(head.length - 1) === ")") {
        var lv = 0, j;
        for (j = head.length - 1; j >= 0; j--) { if (head[j] === ")") lv++; else if (head[j] === "(" && --lv === 0) break; }
        var word = head.slice(0, j).replace(/\s+$/, "");
        if (/\bif$/.test(word)) return { kind: "if", open: k };
        if (/\bfunction$/.test(word)) return { kind: "function", open: k, name: (/([\w$]+)\s*[=:]\s*function$/.exec(word) || [])[1] || "" };
      }
      return { kind: "", open: k };
    }

    // staysOnScreenX / isOnWallX: the new coordinate, on the right axis.
    re = new RegExp("(" + NAME + ")\\s*\\.\\s*(staysOnScreen|isOnWall)([XY])\\s*\\(", "g");
    while ((m = re.exec(text))) {
      var openP = m.index + m[0].length - 1, closeP = matchClose(openP, "(", ")");
      if (closeP < 0) continue;
      var arg = text.slice(openP + 1, closeP).trim(), ax = m[3].toLowerCase(), other = ax === "x" ? "y" : "x";
      var fn = m[2] + m[3], obj = m[1];
      if (!arg) continue;
      // enemyTriangle.isOnWallY(enemyCircle.y + ...): asked to one, with the place of another.
      var whose = new RegExp("^(" + NAME + ")\\s*\\.\\s*[xy]\\b").exec(arg);
      var argAt = openP + 1 + /^\s*/.exec(text.slice(openP + 1))[0].length, then = /^\s*\)\s*\{/.exec(text.slice(closeP + 1)), bodyOpen = then ? closeP + then[0].length : -1;
      var inIf = then ? text.slice(bodyOpen, T.close(bodyOpen)) : "", anchorW = m[2] === "isOnWall" ? "bounce" : "walls";
      if (whose && whose[1] !== obj) {
        // Which of the two is it? The one the if changes.
        var changes = (new RegExp("(" + NAME + ")\\s*\\.\\s*(?:speed[XY]|[xy])\\s*=").exec(inIf) || [])[1], argRight = arg.replace(new RegExp("(^|[^.\\w$])" + T.esc(whose[1]) + "(?=\\s*\\.)", "g"), "$1" + obj);
        add(m.index, m[0].length, "Perguntas ao `" + obj + "`, mas com a coordenada do `" + whose[1] + "`: escreve `" + (changes === obj ? obj + "." + fn + "(" + argRight + ")" : whose[1] + "." + fn + "(...)") + "`.",
            "Na linha {line}, a pergunta é ao `" + obj + "`, mas a coordenada é do `" + whose[1] + "`.\nUsa o mesmo dos dois lados: `" + (changes === obj ? obj + "." + fn + "(" + argRight : whose[1] + "." + fn + "(" + arg) + ")`.", anchorW, null,
            changes === obj ? put(argAt, arg.length, argRight) : put(m.index, obj.length, whose[1]));
      }
      if (new RegExp("\\." + other + "\\b").test(arg) && !new RegExp("\\." + ax + "\\b").test(arg)) {
        // The if changes the x: then it is the coordinate that is wrong, not the question.
        var up = ax.toUpperCase(), low2 = other.toUpperCase(), keeps = new RegExp("\\.\\s*(?:" + ax + "|speed" + up + ")\\s*[-+]?=").test(inIf) && !new RegExp("\\.\\s*(?:" + other + "|speed" + low2 + ")\\s*[-+]?=").test(inIf);
        var argAxis = arg.replace(new RegExp("\\.\\s*" + other + "\\b", "g"), "." + ax).replace(new RegExp("speed" + low2 + "\\b", "g"), "speed" + up).replace(new RegExp("\\b" + other + "Speed\\b", "g"), ax + "Speed");
        add(m.index, m[0].length, "`" + fn + "` verifica a coordenada `" + ax + "`, mas aqui vai uma `" + other + "`: usa `" + m[2] + other.toUpperCase() +
            "` para o `" + other + "`, ou dá-lhe o `" + obj + "." + ax + "`.",
            "Na linha {line}, o `" + fn + "` recebe uma coordenada `" + other + "`, mas só verifica o `" + ax + "`.\n" + (keeps ? "Dá-lhe a coordenada `" + ax + "`: `" + obj + "." + fn + "(" + argAxis + ")`." : "Para o `" + other + "` usa `" + m[2] + other.toUpperCase() + "(...)`."),
            anchorW, null, keeps ? put(argAt, arg.length, argAxis) : put(openP - 1 - /\s*$/.exec(text.slice(0, openP))[0].length, 1, low2));
      } else if (!/\.\s*[xy]\b/.test(arg) && /^[\w$]+$/.test(arg)) {
        add(m.index, m[0].length, "`" + fn + "` precisa da nova coordenada, não só da velocidade: escreve `" + obj + "." + fn + "(" + obj + "." + ax + " + " + arg + ")`.",
            "Na linha {line}, o `" + fn + "` só recebe `" + arg + "`.\nDá-lhe o sítio para onde vai: `" + obj + "." + ax + " + " + arg + "`.", m[2] === "isOnWall" ? "bounce" : "walls-coord", null, put(argAt, 0, obj + "." + ax + " + "));
      }
      // staysOnScreen to bounce: the speed flips while it is INSIDE the screen, so it shakes on the spot.
      var after = text.slice(closeP + 1), body = /^\s*\)\s*\{([^}]*)\}/.exec(after);
      if (m[2] === "staysOnScreen" && body && new RegExp("speed" + m[3] + "\\s*=\\s*-").test(body[1]))
        add(m.index, m[0].length, "Para ressaltar, usa `" + obj + ".isOnWall" + m[3] + "(...)`: o `staysOnScreen" + m[3] + "` dá `true` enquanto está dentro do ecrã, e o " + obj + " fica a tremer.",
            "Na linha {line}, para ressaltar nas paredes, a pergunta é `" + obj + ".isOnWall" + m[3] + "(...)`.\nO `staysOnScreen" + m[3] + "` é para o player não sair do ecrã.", "bounce", null, put(m.index + m[0].lastIndexOf("staysOnScreen"), 13, "isOnWall"));
    }

    // if (...);   the ; ends the if: the block below always runs.
    re = /\bif\s*\(/g;
    while ((m = re.exec(text))) {
      var pc = matchClose(text.indexOf("(", m.index), "(", ")");
      if (pc > 0 && /^\s*;/.test(text.slice(pc + 1)))
        add(m.index, pc + 2 - m.index, "Tira o `;` depois do `if (...)`: com ele, o `if` acaba ali e o bloco `{ }` corre sempre.",
            "Na linha {line} há um `;` logo a seguir ao `if (...)`.\nTira-o: com ele, o `if` acaba ali, e o que está entre `{ }` corre sempre.", "if", null, put(pc + 1 + text.slice(pc + 1).indexOf(";"), 1, ""));
    }

    // let enemy = ... inside a function, when enemy is already declared on top: another enemy, only in there.
    var onTop = {};
    decls.forEach(function (v) { if (v.depth === 0) onTop[v.name] = true; });
    decls.forEach(function (v) {
      if (v.depth > 0 && !v.fn && v.value && onTop[v.name])
        add(v.at, v.name.length, "Tira o `let`: `let " + v.name + "` aqui cria outra `" + v.name + "`, que só existe dentro desta função. A do topo fica vazia.",
            "Na linha {line}, o `let` cria outra `" + v.name + "`, só dentro desta função: a do topo continua vazia.\nTira o `let` e escreve só `" + v.name + " = ...`.", "variaveis-mudar", null, put(v.from, v.at - v.from, ""));
    });

    // enemy.speedx = 3: a property with a typo makes a new one, and nothing happens.
    re = new RegExp("(" + NAME + ")\\s*\\.\\s*(" + NAME + ")\\s*=(?![=>])", "g");
    while ((m = re.exec(text))) {
      if (LIBRARY.indexOf(m[1]) >= 0 || PROPERTIES.indexOf(m[2]) >= 0 || ownMethods[m[2]] || METHODS.indexOf(m[2]) >= 0) continue;
      var nearP = closest(m[2], PROPERTIES);
      if (nearP && nearP.length > 2)
        add(m.index + m[0].indexOf(m[2], m[1].length), m[2].length, "Não existe `" + m[2] + "`: querias dizer `" + nearP + "`? (maiúsculas contam)",
            "Na linha {line} escreveste `" + m[1] + "." + m[2] + "`: assim crias uma coisa nova, e nada acontece.\nQuerias escrever `" + m[1] + "." + nearP + "`?", "ref-objects", null, put(m.index + m[0].indexOf(m[2], m[1].length), m[2].length, nearP));
    }

    // enemy.speedX = enemy.speedX * 1.1 outside an if, in a function that runs all the time: it speeds up without stopping.
    re = new RegExp("(" + NAME + ")\\s*\\.\\s*(speedX|speedY|speed)\\s*=\\s*\\1\\s*\\.\\s*\\2\\s*[*+]", "g");
    while ((m = re.exec(text))) {
      var bk = blockOf(m.index);
      if (bk.kind === "function" && bk.name && bk.name !== "start" && !/^(left|right|up|down|enter|space)$/.test(bk.name))
        add(m.index, m[0].length, "Esta linha corre sempre que a `" + bk.name + "` corre: o " + m[1] + " acelera sem parar. Põe-na dentro do `if`, para só acontecer quando apanhas uma moeda.",
            "A linha {line} não está dentro de nenhum `if`: corre 60 vezes por segundo, e o " + m[1] + " acelera sem parar.\nPõe-na dentro do `if (player.isTouching(coin)) { }`.", "faster", null, function () {
              var ask = /\bif\s*\(\s*[\w$]+\s*\.\s*isTouching\s*\(\s*(?:coin|moeda)\w*\s*\)\s*\)\s*\{/i.exec(text), a = T.startOf(m.index), b = T.endOf(a);
              return ask && T.moved(a, b, T.inside(ask.index + ask[0].length - 1, code.slice(a, b)));
            });
    }

    // enemy.speedX * 1.1;   player.x + speed;   a sum that is not kept anywhere.
    lines.forEach(function (t, k) {
      var sum = new RegExp("^\\s*(" + NAME + "(?:\\s*\\.\\s*" + NAME + ")*)\\s*([-+*/])\\s*([^=;]+?)\\s*;?\\s*$").exec(t);
      if (!sum || /[=(]/.test(t) || isKeyword(sum[1].split(".")[0])) return;
      var prevT = k > 0 ? lines.slice(0, k).join("\n").replace(/\s+$/, "") : "";
      if (/[-+*\/%=<>!&|?:,.(\[]$/.test(prevT)) return;
      var target = sum[1].replace(/\s+/g, "");
      add(lineStarts[k] + t.search(/\S/), t.trim().length, "Esta conta não fica guardada em lado nenhum: escreve `" + target + " = " + t.trim().replace(/;$/, "") + ";`.",
          "A linha {line} faz uma conta, mas não guarda o resultado: assim nada muda.\nEscreve `" + target + " = " + t.trim().replace(/;$/, "") + ";`.", "walls-coord", null, put(lineStarts[k] + t.search(/\S/), 0, target + " = "));
    });

    // Game.gameover(), Game.GameOver(): a function of Game with a typo.
    re = new RegExp("\\b(Game|Draw|Keyboard)\\s*\\.\\s*(" + NAME + ")\\s*\\(", "g");
    while ((m = re.exec(text))) {
      if (OWNED[m[1]].indexOf(m[2]) >= 0) continue;
      var nearG = closest(m[2], OWNED[m[1]]);
      if (nearG) add(m.index, m[0].length - 1, "Não existe `" + m[1] + "." + m[2] + "`: querias dizer `" + m[1] + "." + nearG + "`? (maiúsculas contam)",
                     "Na linha {line} escreveste `" + m[1] + "." + m[2] + "`.\nQuerias escrever `" + m[1] + "." + nearG + "`?",
                     nearG === "gameOver" ? "gameover" : { Game: "ref-game", Draw: "ref-draw", Keyboard: "ref-keyboard" }[m[1]], null, put(m.index + m[0].indexOf(m[2], m[1].length), m[2].length, nearG));
    }
    // Game.isGameOver(): a value, without ( ).
    re = /\bGame\s*\.\s*isGameOver\s*\(/g;
    while ((m = re.exec(text)))
      add(m.index, m[0].length, "`Game.isGameOver` é um valor (`true` ou `false`), não uma função: escreve-o sem `( )`.",
          "Na linha {line}, `Game.isGameOver` leva `( )`, mas é um valor.\nEscreve `if (Game.isGameOver) { ... }`.", "restart", null, function () { var o = m.index + m[0].length - 1, c = T.close(o); return c > 0 && put(o, c + 1 - o, ""); });

    // let coin = Draw.circle() on top, with Game.restart(): the restart clears everything and runs start() again, and the coin is gone.
    if (/\bGame\s*\.\s*restart\s*\(/.test(text))
      decls.forEach(function (v) {
        if (v.depth === 0 && v.value && /^\s*Draw\s*\./.test(text.slice(v.end)))
          add(v.at, v.name.length, "Cria `" + v.name + "` dentro do `" + startName + "`: o `Game.restart()` apaga tudo e só volta a criar o que está no `" + startName + "`.",
              "O `" + v.name + "` (linha {line}) é criado fora do `" + startName + "`: depois do `Game.restart()` desaparece.\nNo topo deixa só `let " + v.name + ";`, e no `" + startName + "` escreve `" + v.name + " = Draw...`.", "restart", null, function () {
                var end = T.endOf(v.from), made = code.slice(v.at, end);
                return T.all(put(v.at + v.name.length, end - v.at - v.name.length, ";"), T.inStart(made + (/;$/.test(made) ? "" : ";"), true));
              });
      });

    // ---- From the students' code of session 2 ----
    var restarts = /\b(Game|game)\s*\.\s*restart\s*\(/.test(text);
    var startAt = /(?:\blet\s+start|\bgame\s*\.\s*start)\s*=\s*function\s*\([^)]*\)\s*\{/.exec(text);
    var startOpen = startAt ? startAt.index + startAt[0].length - 1 : -1, startClose = startAt ? matchClose(startOpen, "{", "}") : -1;
    function inStart(index) { return index > startOpen && index < startClose; }

    // enemy = Draw.square() without any "let enemy;": it works, but a typo would go unnoticed. One tip for all of them.
    var noLet = [], noLetAt = -1;
    re = new RegExp("(^|[;{}\\n])([ \\t]*)(" + NAME + ")[ \\t]*=(?![=>])", "g");
    while ((m = re.exec(text))) {
      re.lastIndex = m.index + m[0].length;
      var at0 = m.index + m[1].length + m[2].length;
      if (declared[m[3]] || isKeyword(m[3]) || GLOBALS.indexOf(m[3]) >= 0 || m[3] === "game") continue;
      var inObj = blockOf(at0);
      if (inObj.open >= 0 && !inObj.kind && /[(,:=]\s*$/.test(text.slice(0, inObj.open))) continue;   // { color = "red" }: an object
      if (/^\s*function\b/.test(text.slice(m.index + m[0].length))) {
        add(at0, m[3].length, "Falta o `let` antes de `" + m[3] + "`: escreve `let " + m[3] + " = function () {`.",
            "Na linha {line} falta o `let`, para declarar a função.\nEscreve `let " + m[3] + " = function () {`.", "funcoes", null, put(at0, 0, "let "));
        continue;
      }
      if (noLet.indexOf(m[3]) < 0) { noLet.push(m[3]); if (noLetAt < 0) noLetAt = at0; }
    }
    // Outside the functions: after Game.restart() it is gone, because only start() runs again.
    re = new RegExp("(^|[;{}\\n])([ \\t]*)(" + NAME + ")[ \\t]*=\\s*Draw\\s*\\.", "g");
    while (restarts && startAt && (m = re.exec(text))) {
      var dAt = m.index + m[1].length + m[2].length;
      if (depth[dAt] !== 0) continue;
      add(dAt, m[3].length, "`" + m[3] + "` é criado fora do `" + startName + "`: depois do `Game.restart()` desaparece. Põe esta linha, e as da velocidade, dentro do `" + startName + "`.",
          "O `" + m[3] + "` (linha {line}) é criado fora do `" + startName + "`.\nQuando o jogo recomeça, só corre o `" + startName + "`: o `" + m[3] + "` desaparece. Põe lá dentro esta linha e as da velocidade dele.", "restart", null, function () {
            // this line, and the others about it that are also outside
            var about = new RegExp("(^|[;{}\\n])([ \\t]*)" + T.esc(m[3]) + "\\s*(?:\\.\\s*" + NAME + "\\s*)?=(?!=)", "g"), o, lines = [], cuts = [];
            while ((o = about.exec(text))) {
              var x = o.index + o[1].length + o[2].length, y;
              about.lastIndex = o.index + o[0].length;
              if (x < dAt || depth[x] !== 0) continue;
              y = T.endOf(x);
              lines.push(T.shifted(code.slice(x, y), T.indent(x), ""));
              cuts = cuts.concat(T.cut(x, y));
            }
            return T.all(cuts, T.inStart(lines.join("\n")));
          });
    }
    if (noLet.length) {
      var lets = noLet.map(function (n) { return "`let " + n + ";`"; }).join(", ");
      add(noLetAt, noLet[0].length, "Falta declarar no topo: " + lets + ".",
          "Estás a usar " + (noLet.length > 1 ? "variáveis que nunca declaraste" : "uma variável que nunca declaraste") + " (a primeira na linha {line}).\nNo topo, ao lado de `let player;`, escreve " + lets + ".", "variaveis-topo",
          null, editsFor(code, [{ text: noLet.map(function (n) { return "let " + n + ";"; }).join("\n"), after: placeFor(code, "variables") }]));
    }

    // Game.gameOver() outside every function: the game opens already over.
    re = /\bGame\s*\.\s*gameOver\s*\(/g;
    while ((m = re.exec(text)))
      if (depth[m.index] === 0 && !brackets(code))
        add(m.index, m[0].length - 1, "Este `Game.gameOver` está fora das funções: o jogo abre já em GAME OVER. Apaga-o, ou põe-no dentro do `if` da `touchEnemy`.",
            "O `Game.gameOver` da linha {line} está fora das funções: corre logo ao abrir, e o jogo começa já em GAME OVER.\nApaga-o, ou põe-no dentro do `if` da `touchEnemy`.", "gameover", null, T.cut(m.index, T.endOf(m.index)));

    // The same key twice: in two Keyboard.onHold (both run: double speed), or in the same one (only the last counts).
    var keysSeen = {}, keysAt = {};
    function squeezed(s) { return s.replace(/[\s;]+/g, ""); }
    re = /\bKeyboard\s*\.\s*(onHold|onDown|onKeyDown|onUp|onKeyUp)\s*\(\s*\{/g;
    while ((m = re.exec(text))) {
      var objOpen = m.index + m[0].length - 1, objClose = matchClose(objOpen, "{", "}");
      if (objClose < 0) continue;
      var kind = m[1].replace("Key", ""), mine = {}, keyAt = {}, names = 0, again = [], againAt = [], firstLine = 0, k2;
      var keyRe = /([A-Za-z_$][\w$]*)\s*:/g;
      keyRe.lastIndex = objOpen;
      while ((k2 = keyRe.exec(text)) && k2.index < objClose) {
        if (depth[k2.index] !== depth[objOpen] + 1) continue;
        var key = k2[1].toLowerCase();
        if (mine[key]) {
          // what each one does, and the key that would do it: up: function () { player.move(0, speed); }  ->  down
          var f1 = text.indexOf("{", keyAt[key]), f2 = text.indexOf("{", k2.index), b1 = code.slice(f1 + 1, T.close(f1)).trim(), b2 = code.slice(f2 + 1, T.close(f2)).trim();
          var step = /\.\s*move\s*\(\s*(-?)\s*([\w$.]+)\s*,\s*(-?)\s*([\w$.]+)\s*\)/.exec(b2), meant = !step ? "" : step[2] === "0" ? (step[3] ? "up" : "down") : step[4] === "0" ? (step[1] ? "left" : "right") : "";
          var other2 = meant && meant !== key && /^(up|down|left|right)$/.test(key) && !new RegExp("[{,]\\s*" + meant + "\\s*:").test(text.slice(objOpen, objClose)) ? meant : "";
          var both = !b1 || squeezed(b2).indexOf(squeezed(b1)) >= 0 ? [] : /\bmove\s*\(/.test(b1) && /\bmove\s*\(/.test(b2) ? null : T.inside(f2, T.shifted(b1, T.indent(T.close(f1)) + "  ", ""), true);
          add(k2.index, k2[1].length, "A tecla `" + k2[1] + "` está duas vezes: só a última conta. " + (other2 ? "Querias dizer `" + other2 + "`?" : "Junta tudo numa só."),
              "A tecla `" + k2[1] + "` está duas vezes no mesmo `Keyboard." + m[1] + "`: só conta a última (linha {line}).\n" + (other2 ? "Querias dizer `" + other2 + "`?" : "Junta tudo numa só."), "ref-keyboard", null,
              other2 ? put(k2.index, k2[1].length, other2) : T.all(T.cutEntry(keyAt[key]), both));
        } else if (keysSeen[kind + key]) { again.push("`" + k2[1] + "`"); againAt.push({ at: k2.index, first: keysAt[kind + key] }); firstLine = firstLine || keysSeen[kind + key]; }
        mine[key] = place(k2.index).line;
        keyAt[key] = k2.index;
        names++;
      }
      for (var mk in mine) if (!keysSeen[kind + mk]) { keysSeen[kind + mk] = mine[mk]; keysAt[kind + mk] = keyAt[mk]; }
      if (again.length)
        add(m.index, m[0].length, (again.length > 1 ? "As teclas " : "A tecla ") + again.join(", ") + " já " + (again.length > 1 ? "estão" : "está") + " noutro `Keyboard." + m[1] + "` (linha " + firstLine +
            "): correm os dois, e o player anda ao dobro da velocidade. Junta tudo num só.",
            "Tens dois `Keyboard." + m[1] + "` com " + (again.length > 1 ? "as mesmas teclas" : "a mesma tecla") + ": linhas " + firstLine + " e {line}.\nCorrem os dois, por isso o player anda ao dobro da velocidade. Junta tudo no primeiro, e apaga o segundo.", "ref-keyboard", null, function () {   // the second one goes away, and what only it has goes to the first
              var d = twice(code).filter(function (d) { return d.what === "keys" && d.again.from === m.index; })[0];
              return d && d.join && d.join.edits;
            });
    }

    // let speed = 5; on top, then speed = 0 during the game: Game.restart() only runs start(), so it stays at 0.
    if (restarts && startAt) decls.forEach(function (v) {
      if (v.depth !== 0 || v.fn || !v.value || /^const\b/.test(text.slice(v.from))) return;
      var first = /^\s*(-?\d+(?:\.\d+)?)\s*(?:;|\n|$)/.exec(text.slice(v.end));
      if (!first) return;
      var set = new RegExp("(^|[^.\\w$])" + v.name.replace(/\$/g, "\\$") + "\\s*[-+*/]?=(?!=)\\s*([^;\\n]*)", "g"), s, where = -1, reset = false;
      while ((s = set.exec(text))) {
        var sAt = s.index + s[1].length;
        if (sAt === v.at) continue;
        if (inStart(sAt) || s[2].trim() === first[1]) reset = true;
        else if (depth[sAt] > 0 && where < 0) where = sAt;
      }
      if (where >= 0 && !reset)
        add(where, v.name.length, "`" + v.name + "` muda aqui, mas o `Game.restart()` não a põe como estava. No `" + startName + "`, escreve `" + v.name + " = " + first[1] + ";`.",
            "A variável `" + v.name + "` muda na linha {line}, e quando o jogo recomeça fica assim.\nO `Game.restart()` só corre o `" + startName + "`: escreve lá dentro `" + v.name + " = " + first[1] + ";`.", "restart", null, T.inStart(v.name + " = " + first[1] + ";"));
    });

    // if (...) [ ... ]   and what it looks like halfway through the fix:  {[ ... ]   { ... ]   {[ ... }
    wrongBlocks(text).forEach(function (w) {
      var first = w.edits[0].char;
      add(w.at, w.length, "No bloco " + w.of + " vai uma chaveta, não um parêntese " + (/[()]/.test(first) ? "curvo" : "reto") + " `" + first + "`: escreve `{ ... }`.",
          "Na linha {line}, há um `" + first + "` no bloco " + w.of + ".\nO código do bloco vai entre chavetas: `{ ... }`.", "if",
          { key: w.key, of: w.of, edits: w.edits.map(function (e) { var p = place(e.at); return { line: p.line, col: p.col, char: e.char, to: e.to }; }) }, w.edits.map(function (e) { return { from: e.at, to: e.at + 1, text: e.to }; }));
    });

    // if (player.lives = 0)   and   if (!player.isBlinking)
    re = /\bif\s*\(/g;
    while ((m = re.exec(text))) {
      var cOpen = m.index + m[0].length - 1, cClose = matchClose(cOpen, "(", ")");
      if (cClose < 0) continue;
      var cond = text.slice(cOpen + 1, cClose), eq = /[^=!<>+\-*\/]=(?![=>]|\s*=)/.exec(cond.replace(/=\s+=/g, "=="));   // (= =: the error says it)
      var noLives = eq && /^\s*([\w$]+\s*\.\s*lives)\s*=\s*0\s*$/.exec(cond);
      if (noLives)
        add(cOpen + 1, cond.length, "Um `=` sozinho muda o valor, não pergunta: escreve `" + noLives[1] + " < 1`.",
            "Na linha {line}, o `if` tem um `=` sozinho: assim muda o valor, em vez de perguntar.\nPara perguntar se já não há vidas, escreve `" + noLives[1] + " < 1`.", "no-lives", null, put(cOpen + 1, cond.length, noLives[1] + " < 1"));
      else if (eq)
        add(cOpen + 1, cond.length, "Um `=` sozinho muda o valor, não pergunta: para comparar, escreve `===`.",
            "Na linha {line}, o `if` tem um `=` sozinho: assim muda o valor, em vez de perguntar.\nPara perguntar se é igual, escreve `===`: `" + cond.replace(/([^=!<>])=(?!=)/, "$1===").trim() + "`.", /lives/.test(cond) ? "no-lives" : "if", null, put(cOpen + 1 + eq.index + 1, 1, "==="));
      var noCall = new RegExp("(" + NAME + ")\\s*\\.\\s*(isBlinking|isTouching|isNear|staysOnScreen[XY]?|isOnWall[XY])\\b(?!\\s*\\()").exec(cond);
      if (noCall)
        add(cOpen + 1 + noCall.index, noCall[0].length, "Faltam os `( )`: `" + noCall[2] + "` é uma função. Sem eles, a pergunta nunca é feita.",
            "Na linha {line}, faltam os `( )` depois de `" + noCall[2] + "`.\nSem eles, a pergunta nunca é feita: escreve `" + noCall[1] + "." + noCall[2] + "(" + (noCall[2] === "isBlinking" ? "" : "...") + ")`.",
            noCall[2] === "isBlinking" ? "blink" : "if", null, function () {
              var axis = noCall[2].slice(-1), arg = "", low = axis.toLowerCase();
              if (/Touching$/.test(noCall[2])) arg = touchedAt(m.index, noCall[1]);
              else if (/^isOnWall/.test(noCall[2])) arg = noCall[1] + "." + low + " + " + noCall[1] + ".speed" + axis;
              else if (/[XY]$/.test(noCall[2]) && declared[low + "Speed"]) arg = noCall[1] + "." + low + " + " + low + "Speed";
              return (arg || noCall[2] === "isBlinking") && put(cOpen + 1 + noCall.index + noCall[0].length, 0, "(" + arg + ")");
            });
    }

    // enemy2.speedX = enemy.speedX * 1.1: it copies the speed (and the direction) of the other one.
    var copies = {};
    re = new RegExp("(" + NAME + ")\\s*\\.\\s*(speed[XY])\\s*=\\s*(" + NAME + ")\\s*\\.\\s*\\2\\s*[*+]", "g");
    while ((m = re.exec(text))) {
      if (m[1] === m[3] || copies[m[1]]) continue;
      copies[m[1]] = true;
      add(m.index, m[0].length, "O `" + m[1] + "` fica com a velocidade e a direção do `" + m[3] + "`. Para acelerar a dele: `" + m[1] + "." + m[2] + " = " + m[1] + "." + m[2] + " * ...`.",
          "Na linha {line}, o `" + m[1] + "` copia a velocidade do `" + m[3] + "`: pode mudar de direção de repente.\nPara acelerar a dele, escreve `" + m[1] + "." + m[2] + "` dos dois lados do `=`.", "faster", null, function () {   // both speeds
            var both = new RegExp("(^|[^.\\w$])(" + T.esc(m[1]) + "\\s*\\.\\s*(speed[XY])\\s*=\\s*)" + T.esc(m[3]) + "(?=\\s*\\.\\s*\\3\\s*[*+])", "g"), b, changes = [];
            while ((b = both.exec(text))) changes = changes.concat(put(b.index + b[1].length + b[2].length, m[3].length, m[1]));
            return changes;
          });
    }

    // ---- Session 3: the list of coins and the lives ----
    listsIn(text).forEach(function (l) {
      var on = new RegExp("(^|[^.\\w$])" + l.replace(/\$/g, "\\$") + "\\s*\\.\\s*(" + NAME + ")\\s*\\(", "g"), o;
      while ((o = on.exec(text)))
        if (OBJECT_ONLY.indexOf(o[2]) >= 0)
          if (o[2] === "isTouching" || o[2] === "touching") {   // coins.isTouching(player): the other way round
            var tArg = new RegExp("^\\s*(" + NAME + ")\\s*\\)").exec(text.slice(o.index + o[0].length)), tWho = tArg ? tArg[1] : "player";
            add(o.index + o[1].length, o[0].length - o[1].length - 1, "`" + l + "` é a lista toda: quem pergunta é o `" + tWho + "`. Escreve `" + tWho + ".isTouching(" + l + ")`.",
                "Na linha {line}, `" + l + "` é a lista toda, e quem pergunta é um objeto só.\nTroca a ordem: `" + tWho + ".isTouching(" + l + ")`.", "touch-list", null,
                tArg && put(o.index + o[1].length, o[0].length - o[1].length + tArg[0].length, tWho + ".isTouching(" + l + ")"));
          } else add(o.index + o[1].length, o[0].length - o[1].length - 1, "`" + l + "` é a lista toda: para a moeda em que o player toca, escreve `player.getTouching(" + l + ")." + o[2] + "(...)`.",
              "Na linha {line}, `" + l + "` é a lista toda, e `" + o[2] + "` é de um objeto só.\nEscreve `player.getTouching(" + l + ")." + o[2] + "(...)`: o objeto da lista em que o player está a tocar.", "touch-list", null, put(o.index + o[1].length, l.length, "player.getTouching(" + l + ")"));
    });
    var lose = /\bloseLife\s*\(/.exec(text);
    if (lose && !/\.\s*lives\s*\(/.test(text)) {   // (player.lives(3): the error says it)
      var loser = (/([\w$]+)\s*\.\s*$/.exec(text.slice(0, lose.index)) || [])[1] || "player", loseFrom = T.startOf(lose.index);
      if (!/\.\s*lives\s*=(?!=)/.test(text))
        add(lose.index, 8, "O player perde vidas, mas nunca lhe deste nenhuma: no `" + startName + "`, escreve `player.lives = 3;`.",
            "Na linha {line} o player perde uma vida, mas começa com 0.\nNo `" + startName + "`, a seguir a criares o player, escreve `player.lives = 3;`.", "lives", null, function () { return T.afterCreated(loser, loser + ".lives = 3;"); });
      // Fine without blinking if the enemy (or the player) jumps somewhere else.
      var lb = blockOf(lose.index).open, near3 = lb >= 0 ? text.slice(lb, matchClose(lb, "{", "}")) : "";
      var away = /getNewPosition|setPosition|\.\s*[xy]\s*=|\.\s*remove\s*\(/.test(near3);
      if (!away && !/\bisBlinking\b/.test(text))
        add(lose.index, 8, "O jogo pergunta 60 vezes por segundo: assim perdes as vidas todas de uma vez. Só tira a vida se `!player.isBlinking()`.",
            "A linha {line} corre 60 vezes por segundo enquanto o inimigo toca no player: perdes as vidas todas de uma vez.\nPõe à volta `if (!player.isBlinking()) { ... }`, e faz o player piscar: `player.blink(1000);`.", "blink", null, function () {
              // around the if where it loses the life (the one on the outside), with the blink after it
              var ask = null, o;
              for (o = T.opener(loseFrom); o >= 0 && T.ifOf(o); o = T.opener(o)) ask = T.ifOf(o);
              if (!ask) return null;
              var a = ask.from, b = T.endOf(a), end = T.endOf(loseFrom), ind = T.indent(a);
              var part = code.slice(a, b), blink = /\bblink\s*\(/.test(text) ? [] : T.after(loseFrom, loser + ".blink(1000);").map(function (e) { return { from: e.from - a, to: e.to - a, text: e.text }; });
              if (end > b) return null;
              return put(a, b - a, "if (!" + loser + ".isBlinking()) {\n" + T.shifted(applied(part, blink), ind, ind + "  ") + "\n" + ind + "}");
            });
      else if (!away && !/\bblink\s*\(/.test(text))
        add(lose.index, 8, "Perguntas se o player está a piscar, mas ele nunca pisca: a seguir a esta linha, escreve `player.blink(1000);`.",
            "Na linha {line} o player perde uma vida, mas nunca pisca.\nA seguir, escreve `player.blink(1000);`: durante esse segundo não perde mais vidas.", "blink", null, T.after(loseFrom, loser + ".blink(1000);"));
    }

    try { silentMistakes(); } catch (e) {}   // (a rule that fails never takes the other tips with it)

    function silentMistakes() {
      // ---- Mistakes that run without any error: the game just doesn't do what the student wants ----
      // say(index, length, "o que está mal.", "o que fazer.", anchor, the change that does it)
      function say(index, length, wrong, fix, anchor, edits) { add(index, length, wrong + " " + fix, "Linha {line}: " + wrong + "\n" + fix, anchor, null, edits); }
      function each(re, fn) { var m; re.lastIndex = 0; while ((m = re.exec(text))) { var keep = re.lastIndex; fn(m); re.lastIndex = keep; } }
      function lineAt(index) { return place(index).line; }
      function has(re) { return re.test(text); }
      function esc(n) { return n.replace(/\$/g, "\\$"); }
      // The { blocks } around a place, up to the function it is in: -> { fn: "touchEnemy" ("" outside), conds: ["player.isTouching(enemy)"], loop: index of the loop's { or -1 }
      function around(index) {
        var out = { fn: "", conds: [], loop: -1, other: false }, at = index, b;
        for (var guard = 0; guard < 40; guard++) {
          b = blockOf(at);
          if (b.open < 0) return out;
          var head = text.slice(0, b.open);
          if (b.kind === "if") {
            var close = head.lastIndexOf(")"), lv = 0, j;
            for (j = close; j >= 0; j--) { if (text[j] === ")") lv++; else if (text[j] === "(" && --lv === 0) break; }
            out.conds.push(text.slice(j + 1, close));
          } else if (b.kind === "else") out.conds.push("else");
          else if (b.kind === "function") {
            if (b.name) { out.fn = b.name; return out; }
            if (/\bloop\s*\([^()]*,?\s*function\s*\([^)]*\)\s*$/.test(head)) { if (out.loop < 0) out.loop = b.open; }
            else { out.other = true; return out; }
          }
          at = b.open;
        }
        return out;
      }
      // The functions that run() calls: what is in them runs 60 times per second.
      var always = {}, runAt = /\blet\s+run\s*=\s*function\s*\([^)]*\)\s*\{/.exec(text);
      var runOpen = runAt ? runAt.index + runAt[0].length - 1 : -1, runClose = runAt ? matchClose(runOpen, "{", "}") : -1;
      if (runClose > 0) {
        always.run = true;
        var runBody = text.slice(runOpen + 1, runClose), calls = new RegExp("(^|[;{}\\n])([ \\t]*)(" + NAME + ")\\s*\\(\\s*\\)", "g"), cm, called = {};
        while ((cm = calls.exec(runBody))) {
          calls.lastIndex = cm.index + cm[0].length;
          var cAt = runOpen + 1 + cm.index + cm[1].length + cm[2].length;
          if (called[cm[3]] && depth[cAt] === 1)
            say(cAt, cm[3].length, "`" + cm[3] + "()` já foi chamada no `run()`: assim corre duas vezes de cada vez.", "Apaga uma das duas.", "regras", T.cut(cAt, T.endOf(cAt)));
          called[cm[3]] = always[cm[3]] = true;
        }
      }
      function onlyBlinkConds(a) { return a.conds.every(function (c) { return /^\s*!?\s*[\w$]+\s*\.\s*isBlinking\s*\(\s*\)\s*$/.test(c); }); }
      var lists = listsIn(text), objects = {};
      each(new RegExp("(" + NAME + ")\\s*=\\s*Draw\\s*\\.", "g"), function (m) { objects[m[1]] = true; });
      function twin(prop) { return { x: "y", y: "x", speedX: "speedY", speedY: "speedX", width: "height", height: "width" }[prop] || ""; }

      // -- The walls: X and Y swapped when copying lines --
      var wallIfs = {}, sameIf = {};
      each(new RegExp("\\bif\\s*\\(\\s*(" + NAME + ")\\s*\\.\\s*isOnWall([XY])\\s*\\(", "g"), function (m) {
        var key = blockOf(m.index).open + ":" + m[1] + m[2], other = blockOf(m.index).open + ":" + m[1] + (m[2] === "X" ? "Y" : "X");
        if (wallIfs[key]) sameIf[key] = { at: m.index, length: m[0].length, name: m[1], axis: m[2], open: m.index + m[0].length - 1, first: wallIfs[key], other: other };
        wallIfs[key] = lineAt(m.index);
      });
      Object.keys(sameIf).forEach(function (k) {
        var s = sameIf[k], o = s.axis === "X" ? "Y" : "X", low = o.toLowerCase();
        if (!wallIfs[s.other])
          say(s.at, s.length, "Esta pergunta é igual à da linha " + s.first + ": as duas são para as paredes do " + s.axis + ".",
              "Querias dizer `" + s.name + ".isOnWall" + o + "(" + s.name + "." + low + " + " + s.name + ".speed" + o + ")`?", "bounce", function () {
                var shut = T.close(s.open), then = /^\s*\)\s*\{/.exec(text.slice(shut + 1)), changes = put(s.at, shut + 1 - s.at, text.slice(s.at, s.open).replace(/[XY]\s*$/, o) + "(" + s.name + "." + low + " + " + s.name + ".speed" + o + ")");
                var open = then ? shut + then[0].length : -1, body = then ? text.slice(open, T.close(open)) : "", sp, re = new RegExp("speed" + s.axis + "\\b", "g");
                if (body && body.indexOf("speed" + o) < 0) while ((sp = re.exec(body))) changes = changes.concat(put(open + sp.index + 5, 1, o));   // and what it turns around
                return changes;
              });
      });
      each(new RegExp("(" + NAME + ")\\s*\\.\\s*speed([XY])\\s*=\\s*(-?)\\s*\\1\\s*\\.\\s*speed([XY])\\s*(?=[;\\n}])", "g"), function (m) {
        var a = around(m.index), wall = a.conds.map(function (c) { return (c.match(/isOnWall[XY]/g) || []).map(function (w) { return w.slice(-1); }); })[0] || [];
        var right = wall.length === 1 ? wall[0] : m[2], full = "`" + m[1] + ".speed" + right + " = -" + m[1] + ".speed" + right + ";`";
        var key = blockOf(blockOf(m.index).open).open + ":" + m[1] + wall[0];
        var turned = put(m.index, m[0].replace(/\s+$/, "").length, full.slice(1, -2));
        if (m[2] !== m[4])
          say(m.index, m[0].length, "Misturaste o X e o Y: `speed" + m[2] + "` passa a ser a `speed" + m[4] + "`.", "Usa o mesmo dos dois lados: " + full + ".", "bounce", turned);
        else if (!m[3])
          say(m.index, m[0].length, "Esta linha não muda nada: a velocidade fica igual.", "Para virar para o outro lado falta o `-`: " + full + ".", "bounce", turned);
        else if (wall.length === 1 && wall[0] !== m[2] && !sameIf[key]) {
          var bl = blockOf(m.index).open;
          if (!new RegExp("speed" + wall[0] + "\\s*=\\s*-").test(text.slice(bl, matchClose(bl, "{", "}"))))
            say(m.index, m[0].length, "Bateu numa parede do " + wall[0] + ", mas quem vira é a `speed" + m[2] + "`.", "Aqui é " + full + ".", "bounce", turned);
        }
      });
      each(new RegExp("(" + NAME + ")\\s*\\.\\s*([xy])\\s*=\\s*-\\s*\\1\\s*\\.\\s*[xy]\\s*(?=[;\\n}])", "g"), function (m) {
        if (around(m.index).conds.some(function (c) { return /isOnWall/.test(c); }))
          say(m.index, m[0].length, "Assim mudas o `" + m[1] + "` de sítio, em vez de mudares a direção.", "A direção está na velocidade: `" + m[1] + ".speed" + m[2].toUpperCase() + " = -" + m[1] + ".speed" + m[2].toUpperCase() + ";`.", "bounce",
              put(m.index, m[0].replace(/\s+$/, "").length, m[1] + ".speed" + m[2].toUpperCase() + " = -" + m[1] + ".speed" + m[2].toUpperCase()));
      });
      // player.y = player.x + ySpeed   player.x = player.x + ySpeed
      each(new RegExp("(" + NAME + ")\\s*\\.\\s*([xy])\\s*=\\s*\\1\\s*\\.\\s*([xy])\\s*[-+]\\s*((?:" + NAME + "\\s*\\.\\s*)?" + NAME + ")\\s*(?=[;\\n}])", "g"), function (m) {
        var axis = (/speed([XY])$/.exec(m[4]) || /^([xy])Speed$/.exec(m[4]) || [])[1];
        if (m[2] !== m[3] || (axis && axis.toLowerCase() !== m[2])) {
          var term = axis ? m[4].replace(/speed[XY]$/, "speed" + m[2].toUpperCase()).replace(/^[xy]Speed$/, m[2] + "Speed") : m[4];
          say(m.index, m[0].length, "Esta conta mistura o `x` com o `y`.", "Usa o mesmo dos dois lados: `" + m[1] + "." + m[2] + " = " + m[1] + "." + m[2] + " + " + term + ";`.", "walls-coord",
              put(m.index, m[0].replace(/\s+$/, "").length, m[1] + "." + m[2] + " = " + m[1] + "." + m[2] + (/-\s*(?:[\w$]+\s*\.\s*)?[\w$]+\s*$/.test(m[0]) ? " - " : " + ") + term));
        }
      });
      each(new RegExp("(" + NAME + ")\\s*\\.\\s*(isOnWall|staysOnScreen)([XY])\\s*\\(\\s*\\)", "g"), function (m) {
        var ax = m[3].toLowerCase(), step = m[2] === "isOnWall" ? m[1] + ".speed" + m[3] : declared[ax + "Speed"] ? ax + "Speed" : declared[ax] ? ax : "";
        say(m.index, m[0].length, "`" + m[2] + m[3] + "` precisa de saber a coordenada: os `( )` estão vazios.",
            "Escreve `" + m[1] + "." + m[2] + m[3] + "(" + m[1] + "." + ax + " + " + (step || ax + "Speed") + ")`.", m[2] === "isOnWall" ? "bounce" : "walls",
            step && put(m.index + m[0].lastIndexOf("("), m[0].length - m[0].lastIndexOf("("), "(" + m[1] + "." + ax + " + " + step + ")"));
      });

      // -enemy.speedX;   on its own
      each(new RegExp("(^|[;{}\\n])([ \\t]*)-\\s*((" + NAME + ")\\s*\\.\\s*" + NAME + ")[ \\t]*(?=[;\\n}])", "g"), function (m) {
        if (/[-+*\/%=<>!&|?:,.(\[]$/.test(text.slice(0, m.index + m[1].length).replace(/\s+$/, ""))) return;
        say(m.index + m[1].length + m[2].length, m[0].length - m[1].length - m[2].length, "Esta conta não fica guardada em lado nenhum: nada muda.", "Escreve `" + m[3] + " = -" + m[3] + ";`.", "bounce", put(m.index + m[1].length + m[2].length, 0, m[3] + " = "));
      });
      each(/\bloop\s*\(\s*(\d+)\s*,/g, function (m) {
        if (+m[1] > 500) say(m.index, m[0].length, m[1] + " de uma vez é muito: o jogo fica lento.", "Experimenta com menos, por exemplo `loop(20, ...)`.", "list", put(m.index + m[0].indexOf(m[1]), m[1].length, "20"));
      });

      // -- The same line twice: enemy.speedX = 2; enemy.speedX = 2; --
      var repeatedOf = {};
      each(new RegExp("(^|[;{}\\n])([ \\t]*)(" + NAME + ")\\s*\\.\\s*(" + NAME + ")\\s*=\\s*([^=;\\n][^;\\n]*);?[ \\t]*\\n\\s*\\3\\s*\\.\\s*\\4\\s*=(?!=)\\s*([^;\\n]+)", "g"), function (m) {
        if (new RegExp("\\b" + esc(m[3]) + "\\s*\\.\\s*" + esc(m[4]) + "\\b").test(m[6]) || /^\s*function/.test(m[5])) return;   // speedX = speedX * 2: goes on from the first
        var second = m.index + m[0].length - (/[^\n]*$/.exec(m[0])[0].replace(/^\s+/, "").length), other = twin(m[4]), line1 = lineAt(m.index + m[1].length + m[2].length);
        var missing = other && !new RegExp("(^|[^.\\w$])" + esc(m[3]) + "\\s*\\.\\s*" + other + "\\s*=(?!=|\\s*-?\\s*" + esc(m[3]) + "\\b)").test(text);
        repeatedOf[m[3]] = true;
        say(second, m[0].length - (second - m.index), "`" + m[3] + "." + m[4] + "` já tinha um valor na linha " + line1 + ": só conta o último.",
            missing ? "Querias dizer `" + m[3] + "." + other + "`?" : "Apaga a linha que está a mais.", /^speed/.test(m[4]) ? "enemy" : "objetos-js", function () {
              var dot = second + text.slice(second).indexOf(m[4], m[3].length), first = m.index + m[1].length + m[2].length;
              return missing ? put(dot, m[4].length, other) : T.cut(first, T.endOf(first));
            });
      });
      // player = Draw.square(); player = Draw.image(); : the first one stays on the screen, and nothing moves it.
      var made = {};
      each(new RegExp("(^|[^.\\w$])(" + NAME + ")\\s*=\\s*Draw\\s*\\.\\s*(" + NAME + ")", "g"), function (m) {
        var at = m.index + m[1].length, key = blockOf(at).open + ":" + m[2];
        if (made[key]) say(at, m[2].length, "O `" + m[2] + "` é criado duas vezes: o da linha " + made[key].line + " fica parado no ecrã.", "Apaga a linha " + made[key].line + ".", m[3] === "image" ? "picture" : "objetos-criar",
                           T.cut(T.startOf(made[key].at), T.endOf(made[key].at)));
        made[key] = { line: lineAt(at), at: at };
      });
      // An enemy that checks the walls but never got a speed.
      Object.keys(objects).forEach(function (o) {
        if (repeatedOf[o]) return;
        var none = ["X", "Y"].filter(function (a) {
          return new RegExp("\\b" + esc(o) + "\\s*\\.\\s*isOnWall" + a + "\\s*\\(\\s*(?!(?!" + esc(o) + "\\b)[\\w$]+\\s*\\.)").test(text) &&
                 !new RegExp("\\b" + esc(o) + "\\s*\\.\\s*speed" + a + "\\s*=(?!=|\\s*-?\\s*" + esc(o) + "\\s*\\.)").test(text) &&
                 !new RegExp("\\bspeed" + a + "\\s*:").test(text) && !new RegExp("\\b" + esc(o) + "\\s*\\.\\s*speed" + a.toLowerCase() + "\\b").test(text);
        });
        if (!none.length) return;
        var at = new RegExp("(^|[^.\\w$])" + esc(o) + "\\s*=\\s*Draw").exec(text);
        say(at.index + at[1].length, o.length, none.length > 1 ? "O `" + o + "` ainda não tem velocidade: fica parado." : "O `" + o + "` não tem `speed" + none[0] + "`: só anda " + (none[0] === "Y" ? "para os lados." : "para cima e para baixo."),
            "No `" + startName + "`, depois de o criares, escreve " + none.map(function (a) { return "`" + o + ".speed" + a + " = 2;`"; }).join(" e ") + ".", "enemy",
            function () { return T.afterCreated(o, none.map(function (a) { return o + ".speed" + a + " = 2;"; }).join("\n")); });
      });

      // -- Functions: the ( ) that are missing, and where they are called --
      var withParens = METHODS.concat(OWNED.Game, OWNED.Keyboard, ["add", "count"]).filter(function (n) { return n !== "isGameOver" && PROPERTIES.indexOf(n) < 0; });
      each(new RegExp("(^|[;{}\\n])([ \\t]*)([^;{}\\n=:?]*\\.\\s*(" + withParens.join("|") + "))[ \\t]*(?=[;\\n}]|$)", "g"), function (m) {
        if (/^\s*[.(]/.test(text.slice(m.index + m[0].length)) || /^\s*(return|let|const|var)\b|,\s*$/.test(m[3]) || /[(,]\s*$/.test(text.slice(0, m.index + 1))) return;
        var bare = m.index + m[1].length + m[2].length, what = { gameOver: "(\"GAME OVER\")", blink: "(1000)", addScore: "(1)", showMessage: "(\"Olá!\")" }[m[4]] || "()";
        // (a move, a setColor...: it is the student who knows what goes inside)
        var sure = what !== "()" || /^(restart|loseLife|getNewPosition|show|hide|remove|stopAnimation|hideMessage|moveUp|moveDown|moveLeft|moveRight)$/.test(m[4]);
        say(bare, m[3].length, "Faltam os `( )`: sem eles, a `" + m[4] + "` não corre.", "Escreve `" + code.substr(bare, m[3].length).trim() + what + ";`.", m[4] === "restart" ? "restart" : m[4] === "gameOver" ? "gameover" : "objeto-funcoes", sure && put(bare + m[3].length, 0, what));
      });
      decls.forEach(function (v) {
        if (!v.fn || v.name === "run" || v.name === "start" || !startAt || runClose < 0) return;
        var all = new RegExp("(^|[^.\\w$])" + esc(v.name) + "\\s*\\(", "g"), c, first = -1, only = true;
        while ((c = all.exec(text))) { if (inStart(c.index)) { if (first < 0) first = c.index + c[1].length; } else only = false; }
        var fo = text.indexOf("{", v.end), body = fo >= 0 ? text.slice(fo, matchClose(fo, "{", "}")) : "";
        if (first >= 0 && only && /\bisTouching\b|\bisOnWall[XY]\b/.test(body))
          say(first, v.name.length, "No `start()`, a `" + v.name + "` só corre uma vez, quando o jogo abre.", "Chama-a no `run()`: `" + v.name + "();`.", "regras", function () { return T.moved(T.startOf(first), T.endOf(first), T.inRun(v.name + "();")); });
      });
      if (!declared.game && !newApi)
        each(new RegExp("(^|[^.\\w$])game\\s*\\.\\s*(" + OWNED.Game.join("|") + ")\\b", "g"), function (m) {
          say(m.index + m[1].length, 4, "`game` não existe: as maiúsculas contam.", "Escreve `Game." + m[2] + "`, com G grande.", "ref-game", put(m.index + m[1].length, 4, "Game"));
        });
      each(/\bGame\s*\.\s*gameOver\s*\([^()]*\)\s*;?\s*Game\s*\.\s*restart\s*\(/g, function (m) {
        say(m.index + m[0].lastIndexOf("Game"), 12, "O jogo recomeça logo a seguir ao game over: a mensagem nem se vê.", "Apaga este `Game.restart()` e põe-no numa tecla: `enter: function () { Game.restart(); }`.", "restart", function () {
          var again = m.index + m[0].lastIndexOf("Game");
          return T.all(T.cut(again, T.endOf(again)), count(/\bGame\s*\.\s*restart\s*\(/g) > 1 || !/\bKeyboard\s*\.\s*on(Hold|Down|KeyDown)/.test(text) || /\benter\s*:/.test(text) ? [] : T.addKey("enter: function () { Game.restart(); }"));
        });
      });

      // -- The end of the file: start and run --
      each(/\b(?:Game\s*\.\s*(startGame|onUpdate))\s*\(\s*(start|run)\s*\(\s*\)\s*\)/g, function (m) {
        say(m.index, m[0].length, "Aqui vai só o nome da função, sem `( )`: com eles, a `" + m[2] + "` corre logo, uma vez só.", "Escreve `Game." + m[1] + "(" + m[2] + ");`.", m[1] === "startGame" ? "game-start" : "game-run", put(m.index, m[0].length, "Game." + m[1] + "(" + m[2] + ")"));
      });
      if (has(/\bGame\s*\.\s*createGame\b/)) {
        if (startAt && !has(/\bGame\s*\.\s*startGame\s*\(\s*\w/)) say(startAt.index, 9, "Falta começar o jogo: a `start` nunca corre.", "No fim do ficheiro, escreve `Game.startGame(start);`.", "game-start", function () {
          var wrongOne = /\bGame\s*\.\s*startGame\s*\(\s*\)/.exec(text), run = /^[ \t]*Game\s*\.\s*onUpdate\b/m.exec(text);
          if (wrongOne) return put(wrongOne.index, wrongOne[0].length, "Game.startGame(start)");
          return run ? put(run.index, 0, "Game.startGame(start);\n") : put(code.length, 0, (/\n$/.test(code) ? "" : "\n") + "Game.startGame(start);\n");
        });
        if (runAt && !has(/\bGame\s*\.\s*onUpdate\s*\(/)) say(runAt.index, 7, "O jogo não sabe que tem de correr a `run`.", "No fim do ficheiro, escreve `Game.onUpdate(run);`.", "game-run", put(code.length, 0, (/\n$/.test(code) ? "" : "\n") + "Game.onUpdate(run);\n"));
      }

      // -- isTouching, getTouching --
      function touched(what, who, at, length, arg, raw) {
        var end = at + length, open = end - raw.length - 2, right = what === "getTouching" && lists.length ? objectLists(text)[0] || lists[0] : touchedAt(at, who);
        function ask(inside) { return inside && put(open, end - open, "(" + inside + ")"); }
        var str = /^\s*["']([\w$]+)["']\s*$/.exec(raw);
        if (!arg.trim() && !str) say(at, length, "`" + what + "` precisa de saber em quê: os `( )` estão vazios.", "Escreve lá dentro o objeto ou a lista: `" + who + "." + what + "(" + (right || "enemy") + ")`.", what === "getTouching" ? "touch-list" : "if", ask(right));
        else if (str && declared[str[1]] && !/\bname\s*:/.test(text)) say(at, length, "Com aspas é só um texto, não é o objeto `" + str[1] + "`.", "Tira as aspas: `" + what + "(" + str[1] + ")`.", "if", ask(str[1]));
        else if (/,|\|\||&&/.test(arg)) say(at, length, "`" + what + "` só recebe uma coisa de cada vez.", "Junta-as numa lista, e pergunta por ela: `" + what + "(enemies)`.", "list");
        else if (/\[\s*\d+\s*\]/.test(arg)) say(at, length, "`" + arg.trim() + "` é só um dos objetos da lista.", "Para todos, usa a lista inteira: `" + what + "(" + arg.trim().replace(/\s*\[.*/, "") + ")`.", "touch-list", ask(arg.trim().replace(/\s*\[.*/, "")));
      }
      each(new RegExp("(" + NAME + ")\\s*\\.\\s*(isTouching|getTouching)\\s*\\(", "g"), function (m) {
        var open = m.index + m[0].length - 1, close = matchClose(open, "(", ")");
        if (close < 0) return;
        var arg = text.slice(open + 1, close), raw = code.slice(open + 1, close);
        if (arg.trim() === m[1]) say(m.index, close + 1 - m.index, "O `" + m[1] + "` está sempre a tocar em si próprio.", "Escreve entre `( )` em que é que ele toca: `" + m[1] + "." + m[2] + "(" + (touchedAt(m.index, m[1]) || (m[1] === "enemy" ? "player" : "enemy")) + ")`.", "if", touchedAt(m.index, m[1]) && put(open + 1, close - open - 1, touchedAt(m.index, m[1])));
        else touched(m[2], m[1], m.index, close + 1 - m.index, arg, raw);
        if (m[2] === "getTouching") {
          var inIf = around(m.index).conds.map(function (c) { return (new RegExp("(?:^|[^.\\w$])" + esc(m[1]) + "\\s*\\.\\s*isTouching\\s*\\(\\s*([\\w$]+)\\s*\\)").exec(c) || [])[1]; }).filter(Boolean)[0];
          if (inIf && declared[inIf] && /^\s*[\w$]+\s*$/.test(arg) && arg.trim() !== inIf && arg.trim() !== m[1])
            say(m.index, close + 1 - m.index, "O `if` pergunta por `" + inIf + "`, mas aqui procuras em `" + arg.trim() + "`.", "Usa o mesmo nos dois: `" + m[1] + ".getTouching(" + inIf + ")`.", "touch-list", put(open + 1, close - open - 1, inIf));
        }
      });

      // -- The lists --
      lists.forEach(function (l) {
        var L = "(^|[^.\\w$])" + esc(l);
        each(new RegExp(L + "\\s*=\\s*Draw\\s*\\.", "g"), function (m) {
          say(m.index + m[1].length, l.length, "Assim `" + l + "` deixa de ser a lista e passa a ser só um objeto.", "Para o juntar à lista: `" + l + ".add(Draw...);`.", "list", function () {
            var at = m.index + m[1].length, end = T.endOf(at), semi = text[end - 1] === ";" ? 1 : 0, draw = code.slice(at, end - semi).replace(/^[^=]*=\s*/, "");
            return put(at, end - at, l + ".add(" + draw + ");");
          });
        });
        each(new RegExp(L + "\\s*\\.\\s*count\\b(?!\\s*\\()", "g"), function (m) {
          say(m.index + m[1].length, m[0].length - m[1].length, "Faltam os `( )`: `count` é uma função.", "Escreve `" + l + ".count()`.", "list", put(m.index + m[0].length, 0, "()"));
        });
        each(new RegExp(L + "\\s*\\.\\s*remove\\s*\\(\\s*(" + esc(l) + ")?\\s*\\)", "g"), function (m) {
          say(m.index + m[1].length, m[0].length - m[1].length, "`remove` precisa de saber qual é o objeto a tirar.", "Escreve `" + l + ".remove(player.getTouching(" + l + "));`.", "touch-list", put(m.index + m[1].length, m[0].length - m[1].length, l + ".remove(player.getTouching(" + l + "))"));
        });
        each(new RegExp(L + "\\s*\\.\\s*(speedX|speedY|x|y|color|width|height|size|visible)\\b", "g"), function (m) {
          say(m.index + m[1].length, m[0].length - m[1].length, "`" + l + "` é a lista toda: quem tem `" + m[2] + "` é cada objeto dela.", "Muda o objeto antes de o juntares à lista, ou usa `player.getTouching(" + l + ")." + m[2] + "`.", "touch-list",
              around(m.index).conds.some(function (c) { return new RegExp("isTouching\\s*\\(\\s*" + esc(l) + "\\s*\\)").test(c); }) && put(m.index + m[1].length, l.length, "player.getTouching(" + l + ")"));
        });
        each(new RegExp(L + "\\s*\\.\\s*add\\s*\\(\\s*(" + NAME + ")?", "g"), function (m) {
          var at = m.index + m[1].length, a = around(at), len = m[0].length - m[1].length;
          if (a.other) return;
          if (/^\s*["'`]/.test(text.slice(m.index + m[0].length))) return;   // a picture: it stays in the list after a restart
          if (m[2] && m[2] !== "Draw" && a.loop >= 0 && !new RegExp("(^|[^.\\w$])" + esc(m[2]) + "\\s*=").test(text.slice(a.loop, matchClose(a.loop, "{", "}"))))
            say(at, len, "O `loop` junta sempre o mesmo `" + m[2] + "`: a lista fica só com um.", "Cria um novo de cada vez: `" + l + ".add(" + drawOf(m[2]) + ");`.", "list", put(m.index + m[0].length - m[2].length, m[2].length, drawOf(m[2])));
          // the whole line, or the loop it is in: it goes to start()
          var whole = T.startOf(at), b;
          while ((b = T.opener(whole)) >= 0 && !/\b(?:let|const|var)\s+[\w$]+\s*=\s*function\s*\([^)]*\)\s*$/.test(text.slice(0, b))) whole = T.startOf(b);
          function toStart() { return T.moved(whole, T.endOf(whole), T.inStart(T.shifted(code.slice(whole, T.endOf(whole)), T.indent(whole), ""))); }
          if (!a.fn && startAt && restarts)
            say(at, len, "Isto está fora do `" + startName + "`: depois do `Game.restart()` a lista fica vazia.", "Põe estas linhas dentro do `" + startName + "`.", "restart", toStart);
          else if (always[a.fn] && !a.conds.length)
            say(at, len, "A `" + a.fn + "` corre 60 vezes por segundo: junta sempre mais à lista, sem parar.", "Cria os objetos no `" + startName + "`.", "list", toStart);
        });
      });

      // -- Draw: where, and with what --
      var SHAPES = OWNED.Draw.join("|");
      var OPTIONS = ["x", "y", "position", "width", "height", "color", "visible", "speedX", "speedY", "flipX", "flipY", "bounce", "name", "size", "radius", "font", "bold", "align", "image", "lives", "score", "speed", "text"];
      var OTHER_NAMES = { colour: "color", cor: "color", posicao: "position", posicion: "position", pos: "position", largura: "width", altura: "height", tamanho: "size", raio: "radius" };
      var CORES = { azul: "blue", vermelho: "red", amarelo: "yellow", branco: "white", preto: "black", verde: "green", laranja: "orange", roxo: "purple", rosa: "pink", cinzento: "gray", castanho: "brown", rojo: "red", verd: "green" };
      each(new RegExp("\\bDraw\\s*\\.\\s*(" + SHAPES + ")\\s*\\(", "g"), function (m) {
        var open = m.index + m[0].length - 1, close = matchClose(open, "(", ")"), a = around(m.index);
        if (close < 0) return;
        var args = text.slice(open + 1, close), raw = code.slice(open + 1, close), shape = m[1];
        if (shape === "image" && /^\s*(\{|$)/.test(args))
          say(m.index, m[0].length - 1, "Falta dizer qual é a imagem.", "O caminho vem primeiro: `Draw.image(\"sprites/characters/pacman/pacman.png\", { position: \"center\" })`.", "picture", put(open + 1, 0, "\"sprites/characters/pacman/pacman.png\"" + (args.trim() ? ", " : "")));
        if (shape !== "image" && shape !== "text" && /^\s*["'`][^"'`]*\.(png|jpe?g|gif|svg)/i.test(raw))
          say(m.index, m[0].length - 1, "`Draw." + shape + "` desenha uma forma, não uma imagem.", "Escreve `Draw.image(...)`.", "picture", put(m.index + m[0].lastIndexOf(shape), shape.length, "image"));
        if (shape !== "image" && /[{,]\s*image\s*:/.test(args))
          say(m.index, m[0].length - 1, "`Draw." + shape + "` não recebe imagens.", "Escreve `Draw.image(\"sprites/characters/pacman/pacman.png\", { position: \"center\" })`.", "picture", function () {
            var pic = /image\s*:\s*("[^"\n]*"|'[^'\n]*')\s*,?\s*/.exec(raw), rest = pic && raw.replace(pic[0], "").replace(/,\s*\}/, " }").trim();   // the path comes out of the { }
            return pic && put(m.index + m[0].lastIndexOf(shape), close + 1 - m.index - m[0].lastIndexOf(shape), "image(" + pic[1] + (/^\{\s*\}$/.test(rest) ? ", { position: \"center\" }" : ", " + rest) + ")");
          });
        if (shape === "image" && /^\s*["'][^"']*\\/.test(raw))
          say(m.index, m[0].length - 1, "O caminho da imagem tem `\\`.", "Escreve-o com `/`: `\"sprites/characters/pacman/pacman.png\"`.", "picture", function () {
            var path = /["'][^"']*["']/.exec(raw), good = path[0].replace(/\\+/g, "/"), name = good.slice(1, -1);
            allPictures();
            if (PICTURES.concat(FOLDERS).indexOf(name.replace(/^sprites\//, "")) < 0) good = "\"" + (closestPicture(name) || name) + "\"";
            return put(open + 1 + path.index, path[0].length, good);
          });
        if (a.loop >= 0 && !/\b(position|x|y)\s*:/.test(args) && !/getNewPosition|setPosition|\.\s*[xy]\s*=/.test(text.slice(a.loop, matchClose(a.loop, "{", "}"))))
          say(m.index, m[0].length - 1, "O `loop` põe-nos todos no mesmo sítio, uns em cima dos outros: parece só um.", "Escreve `position: \"random\"` dentro das `{ }`.", "list", function () {
            var b = args.indexOf("{"), in2 = b < 0 ? "" : args.slice(b + 1, args.lastIndexOf("}")).trim();
            if (b >= 0) return put(open + 2 + b, 0, " position: \"random\"" + (in2 ? "," : " "));
            return put(open + 1 + args.replace(/\s+$/, "").length, 0, (args.trim() ? ", " : "") + "{ position: \"random\" }");
          });
        if (!a.other && always[a.fn] && !a.conds.length && !lists.some(function (l) { return new RegExp("\\b" + esc(l) + "\\s*\\.\\s*add\\s*\\(\\s*$").test(text.slice(0, m.index)); }))
          say(m.index, m[0].length - 1, "A `" + a.fn + "` corre 60 vezes por segundo: cria sempre mais um, e o jogo fica lento.", "Cria os objetos no `" + startName + "`.", "objetos-criar", function () {
            var at = T.startOf(m.index), own = /^([\w$]+)\s*=/.exec(text.slice(at));
            return (at === m.index || own && depth[at] === 1) && T.moved(at, T.endOf(at), T.inStart(T.shifted(code.slice(at, T.endOf(at)), T.indent(at), "")));
          });
        // { colour: "red" }: an option that doesn't exist is ignored.
        var brace = text.indexOf("{", open);
        if (brace > 0 && brace < close) {
          var opt = new RegExp("[{,]\\s*(" + NAME + ")\\s*:", "g"), o, part = text.slice(brace, close);
          while ((o = opt.exec(part))) {
            opt.lastIndex = o.index + o[0].length;
            var oAt = brace + o.index + o[0].indexOf(o[1], 1);
            if (OPTIONS.indexOf(o[1]) >= 0 || depth[oAt] !== depth[brace] + 1) continue;
            var good = OTHER_NAMES[o[1].toLowerCase()] || closest(o[1], OPTIONS);
            if (good) say(oAt, o[1].length, "O `Draw` não conhece `" + o[1] + "`.", "Querias dizer `" + good + "`?", "ref-draw", put(oAt, o[1].length, good));
          }
        }
      });
      // "centre", "amarelo": the right place for a word, but not one the library knows. (Read from the code: text has no strings.)
      function strings(re, fn) { var m; while ((m = re.exec(code))) if (text[m.index] === code[m.index]) fn(m); }
      strings(/\bposition\s*:\s*(["'])([^"'\n]*)\1/g, function (m) {
        if (m[2] === "random" || m[2] === "center") return;
        var posRight = /^r|alea|calhas/i.test(m[2]) ? "random" : "center";
        say(m.index, m[0].length, "`position` só conhece `\"random\"` (ao acaso) e `\"center\"` (no meio).", "Querias dizer `\"" + posRight + "\"`?", "ref-draw", put(m.index + m[0].length - m[2].length - 1, m[2].length, posRight));
      });
      strings(/\b(?:color\s*[:=](?!=)|setColor\s*\()\s*(["'])([^"'\n]*)\1/g, function (m) {
        if (m[2] === "dark" || !window.CSS || !CSS.supports || CSS.supports("color", m[2])) return;
        var cor = CORES[m[2].toLowerCase()] || closest(m[2].toLowerCase(), ["blue", "red", "yellow", "white", "black", "green", "orange", "purple", "pink", "gray", "brown"]);
        say(m.index, m[0].length, "Não conheço a cor `\"" + m[2] + "\"`.", cor ? "Querias dizer `\"" + cor + "\"`?" : "As cores escrevem-se em inglês: `\"red\"`, `\"blue\"`...", "ref-draw", cor && put(m.index + m[0].length - m[2].length - 1, m[2].length, cor));
      });
      strings(/\b(lives|score|speedX|speedY|speed|x|y|width|height|size)\s*=\s*(["'])(-?\d+(?:\.\d+)?)\2|\bloop\s*\(\s*(["'])(\d+)\4/g, function (m) {
        var n = m[3] || m[5];
        say(m.index, m[0].length, "Com aspas, `\"" + n + "\"` é um texto, não um número.", "Tira as aspas: `" + (m[1] ? m[1] + " = " + n : "loop(" + n + ", ...)") + "`.", "variaveis", put(m.index + m[0].length - n.length - 2, n.length + 2, n));
      });

      // -- The keys --
      var KEYS = ["up", "down", "left", "right", "space", "enter", "shift", "esc"], flips = {};
      var TECLAS = { cima: "up", baixo: "down", esquerda: "left", direita: "right", espaco: "space", entrar: "enter" };
      each(/\bKeyboard\s*\.\s*(?:onHold|onDown|onKeyDown|onUp|onKeyUp)\s*\(\s*\{/g, function (m) {
        var open = m.index + m[0].length - 1, close = matchClose(open, "{", "}");
        if (close < 0) return;
        var key = new RegExp("(" + NAME + ")\\s*:", "g"), k;
        key.lastIndex = open;
        while ((k = key.exec(text)) && k.index < close) {
          if (depth[k.index] !== depth[open] + 1) continue;
          var name = k[1], low = name.toLowerCase();
          if (KEYS.indexOf(low) < 0 && !/^([a-z]|key[a-z]|digit\d|arrow(up|down|left|right)|spacebar|return|escape|shift(left|right))$/.test(low)) {
            var good = TECLAS[low] || closest(low, KEYS);
            say(k.index, name.length, "Não conheço a tecla `" + name + "`.", good ? "Querias dizer `" + good + "`?" : "As teclas são `up`, `down`, `left`, `right`, `space`, `enter` ou uma letra.", "ref-keyboard", good && put(k.index, name.length, good));
            continue;
          }
          var fOpen = text.indexOf("{", k.index);
          if (!/^\s*function\b/.test(text.slice(k.index + k[0].length)) || fOpen < 0) continue;
          var body = text.slice(fOpen, matchClose(fOpen, "{", "}")), dir = { w: "up", s: "down", a: "left", d: "right" }[low] || low;
          var mv = new RegExp("(" + NAME + ")\\s*\\.\\s*move\\s*\\(([^()]*)\\)").exec(body);
          var again2 = text.slice(open, close).match(new RegExp("[{,]\\s*" + esc(name) + "\\s*:", "g")) || [];   // (twice: another tip says it)
          if (mv && again2.length < 2 && /^(up|down|left|right)$/.test(dir)) {
            var parts = mv[2].split(","), side = dir === "left" || dir === "right", back = dir === "left" || dir === "up";
          // player.move of the student may take away instead of adding (player.x = player.x - x): then the signs are the other way round.
          var ownMove = new RegExp("\\.\\s*move\\s*=\\s*function\\b[^{]*\\{").exec(text);
          if (ownMove) {
            var moveOpen = ownMove.index + ownMove[0].length - 1, moveBody = text.slice(moveOpen, matchClose(moveOpen, "{", "}"));
            if ((side ? /\.\s*x\s*(?:-=|=[^;\n]*\.\s*x\s*-)/ : /\.\s*y\s*(?:-=|=[^;\n]*\.\s*y\s*-)/).test(moveBody)) back = !back;
          }
            var simple = /^\s*-?\s*[\w$.]+\s*$/, zero = /^\s*-?0\s*$/, at = fOpen + mv.index, amount = (parts.filter(function (p) { return p && !zero.test(p); })[0] || "speed").replace(/[-\s]/g, "");
            var right = "`" + mv[1] + ".move(" + (side ? (back ? "-" : "") + amount + ", 0" : "0, " + (back ? "-" : "") + amount) + ")`";
            var rightMove = put(at, mv[0].length, right.slice(1, -1));
            if (parts.length === 1) {
              if (mv[2].trim()) say(at, mv[0].length, "`move` precisa de dois valores: quanto anda no x e quanto anda no y.", "Escreve " + right + ".", "speed", rightMove);
            } else if (parts.length === 2 && simple.test(parts[0]) && simple.test(parts[1])) {
              var main = side ? parts[0] : parts[1], rest = side ? parts[1] : parts[0];
              if (zero.test(main) && !zero.test(rest)) say(at, mv[0].length, "A tecla `" + name + "` mexe o player " + (side ? "para cima ou para baixo." : "para os lados."), "Troca a ordem: " + right + " (primeiro o x, depois o y).", "speed", rightMove);
              else if (!zero.test(main) && zero.test(rest) && /^\s*-/.test(main) !== back)
                say(at, mv[0].length, "A tecla `" + name + "` mexe o player ao contrário.", back ? "Falta o `-`: " + right + "." : "Tira o `-`: " + right + ".", "speed", rightMove);
            }
          }
          var fl = /\bflipX\s*=\s*(true|false)\b/.exec(body);
          if (!fl && /\bflip/i.test(body)) flips.unsure = true;   // flipx, flipX = True...: another tip says it
          if (dir === "left" || dir === "right") flips[dir] = { value: fl && fl[1], at: fOpen + (fl ? fl.index : 1), valueAt: fl ? fOpen + fl.index + fl[0].length - fl[1].length : -1, who: (/([\w$]+)\s*\.\s*flipX/.exec(body) || [])[1], key: name, keyAt: k.index, open: fOpen };
        }
      });
      if (flips.left && flips.right && !flips.unsure && (flips.left.value || flips.right.value)) {
        var looksLeft = /["'`](?:[^"'`\n]*\/)?sprites\//.test(code);   // our sprites look left: the right key turns them
        if (flips.left.value === flips.right.value)
          say(flips.right.at, 5, "As duas teclas viram a imagem para o mesmo lado.", "Na `" + flips.left.key + "` é `flipX = " + !looksLeft + "`, e na `" + flips.right.key + "` é `flipX = " + looksLeft + "`.", "picture",
              put(flips.left.valueAt, flips.left.value.length, String(!looksLeft)).concat(put(flips.right.valueAt, flips.right.value.length, String(looksLeft))));
        else if (!flips.left.value || !flips.right.value) {
          var lacks = flips.left.value ? "right" : "left", other = lacks === "left" ? "right" : "left";
          if (count(/\bflipX\s*=\s*(true|false)\b/g) < 2)
            say(flips[lacks].keyAt, flips[lacks].key.length, "A imagem vira na `" + flips[other].key + "`, mas aqui nunca volta a virar.", "Escreve também `player.flipX = " + (flips[other].value === "true" ? "false" : "true") + ";`.", "picture",
                T.inside(flips[lacks].open, (flips[other].who || "player") + ".flipX = " + (flips[other].value === "true" ? "false" : "true") + ";", true));
        }
      }
      strings(/\b(flip[XY]|visible|bounce)\s*=\s*(["'])(true|false)\2/g, function (m) {
        say(m.index, m[0].length, "Com aspas, `\"" + m[3] + "\"` é um texto, e conta sempre como `true`.", "Tira as aspas: `" + m[1] + " = " + m[3] + ";`.", "picture", put(m.index + m[0].length - m[3].length - 2, m[3].length + 2, m[3]));
      });
      // player.flipX === true;   asks, and nobody hears the answer.
      each(new RegExp("(^|[;{}\\n])([ \\t]*)(" + NAME + "(?:\\s*\\.\\s*" + NAME + ")*)\\s*===?\\s*([^=;{}\\n]+?)[ \\t]*(?=[;\\n}])", "g"), function (m) {
        if (/[-+*\/%=<>!&|?:,.(\[]$/.test(text.slice(0, m.index + m[1].length).replace(/\s+$/, "")) || /\)\s*$/.test(m[4]) && !/\(/.test(m[4])) return;
        say(m.index + m[1].length + m[2].length, m[0].length - m[1].length - m[2].length, "`===` pergunta se é igual, não muda nada.", "Para mudar o valor, usa um `=` só: `" + m[3] + " = " + code.substr(m.index + m[0].length - m[4].length - (/[ \t]*$/.exec(m[0])[0].length), m[4].length) + ";`.", "variaveis-mudar", function () { var sign = /===?/.exec(m[0]); return put(m.index + sign.index, sign[0].length, "="); });
      });

      // -- Points and speed, when the coin is caught --
      each(new RegExp("(" + NAME + ")\\s*\\.\\s*(score|lives|speedX|speedY|speed)\\s*=\\s*([-+]?)\\s*(\\d+(?:\\.\\d+)?)\\s*(?=[;\\n}])", "g"), function (m) {
        var a = around(m.index), touching = a.conds.some(function (c) { return /isTouching/.test(c); }), n = parseFloat(m[4]);
        if (m[2] === "score" && n && touching)
          say(m.index, m[0].length, "Assim os pontos ficam sempre em " + m[4] + ".", "Para somar, escreve `" + m[1] + ".addScore(" + m[4] + ");`.", "points", put(m.index, m[0].replace(/\s+$/, "").length, m[1] + ".addScore(" + m[4] + ")"));
        else if (/^speed/.test(m[2]) && touching && n > 1 && n < 2)
          say(m.index, m[0].length, "Assim a velocidade passa a ser " + m[4] + ", em vez de aumentar.", "Escreve `" + m[1] + "." + m[2] + " = " + m[1] + "." + m[2] + " * " + m[4] + ";`.", "faster", put(m.index, m[0].replace(/\s+$/, "").length, m[1] + "." + m[2] + " = " + m[1] + "." + m[2] + " * " + m[4]));
        else if (m[2] === "lives" && n && always[a.fn] && !a.conds.length && !a.other)
          say(m.index, m[0].length, "A `" + a.fn + "` corre 60 vezes por segundo: as vidas voltam sempre a " + m[4] + ".", "Põe esta linha no `" + startName + "`.", "lives", function () {
            var end = T.endOf(m.index), line = code.slice(m.index, end), had = startAt && new RegExp("(^|[^.\\w$])" + esc(m[1]) + "\\s*\\.\\s*lives\\s*=(?!=)").test(text.slice(startOpen, startClose));
            return had ? T.cut(m.index, end) : T.moved(m.index, end, T.afterCreated(m[1], line));
          });
      });
      each(/[-+*\/]\s*(\d+)\s*,\s*(\d+)\s*(?=[;\n}])/g, function (m) {
        if (/[(\[,]$/.test(text.slice(0, m.index).replace(/[\w$.\s]+$/, ""))) return;
        say(m.index, m[0].length, "Em JavaScript os números com vírgula escrevem-se com um ponto.", "Escreve `" + m[1] + "." + m[2] + "`.", "faster", function () { var comma = text.indexOf(",", m.index), n = /^,\s*/.exec(text.slice(comma))[0].length; return put(comma - /\s*$/.exec(text.slice(0, comma))[0].length, n + /\s*$/.exec(text.slice(0, comma))[0].length, "."); });
      });
      each(new RegExp("\\.\\s*(speed[XY]?)\\s*=\\s*[\\w$]+\\s*\\.\\s*\\1\\s*\\*\\s*(\\d+(?:\\.\\d+)?)", "g"), function (m) {
        if (parseFloat(m[2]) >= 3) say(m.index + 1, m[0].length - 1, "Vezes " + m[2] + " de cada vez: em duas ou três moedas já nem se vê.", "Experimenta um número pequeno, como `1.1`.", "faster", put(m.index + m[0].length - m[2].length, m[2].length, "1.1"));
      });

      // -- Lives and blinking --
      var who3 = { lives: {}, blinks: {} };
      each(new RegExp("(" + NAME + ")\\s*\\.\\s*lives\\s*=(?!=)", "g"), function (m) { who3.lives[m[1]] = true; });
      each(new RegExp("(" + NAME + ")\\s*\\.\\s*blink\\s*\\(", "g"), function (m) { who3.blinks[m[1]] = true; });
      var alive = Object.keys(who3.lives), blinkers = Object.keys(who3.blinks);
      each(new RegExp("(" + NAME + ")\\s*\\.\\s*loseLife\\s*\\(", "g"), function (m) {
        var a = around(m.index);
        if (alive.length && !who3.lives[m[1]] && m[1] === "player")
          say(m.index, m[0].length - 1, "O `player` perde vidas, mas quem as tem é o `" + alive[0] + "`.", "No `" + startName + "`, escreve `player.lives = 3;`.", "lives", function () { return T.afterCreated("player", "player.lives = 3;"); });
        else if (alive.length && !who3.lives[m[1]]) say(m.index, m[0].length - 1, "Quem tem vidas é o `" + alive[0] + "`, não o `" + m[1] + "`.", "Escreve `" + alive[0] + ".loseLife();`.", "blink", put(m.index, m[1].length, alive[0]));
        else if (always[a.fn] && !a.other && onlyBlinkConds(a)) say(m.index, m[0].length - 1, "O player perde vidas sem ninguém lhe tocar.", "Põe esta linha dentro de `if (player.isTouching(enemy)) { ... }`.", "blink", function () {
          var what = touchedAt(m.index, m[1]), at = T.startOf(m.index), end = T.close(T.opener(at)), ind = T.indent(at);   // from here to the end of the block
          while (/\s/.test(code[end - 1])) end--;
          return what && put(at, end - at, "if (" + m[1] + ".isTouching(" + what + ")) {\n" + T.shifted(code.slice(at, end), ind, ind + "  ") + "\n" + ind + "}");
        });
        // Lives, but the first touch ends the game.
        if (!a.fn || !alive.length) return;
        each(/\bGame\s*\.\s*gameOver\s*\(/g, function (g) {
          var b = around(g.index);
          if (b.fn === a.fn && !b.conds.some(function (c) { return /lives|else/.test(c); }) && b.conds.length)
            say(g.index, 13, "O jogo acaba logo no primeiro toque, mesmo com vidas.", "Põe-no dentro de `if (" + m[1] + ".lives < 1) { ... }`.", "no-lives", function () {
              // an if with the same question as the one outside it: its question is the one to change
              var mine = T.ifOf(T.opener(g.index)), out2 = mine && T.ifOf(T.opener(mine.from)), at = T.startOf(g.index), ind = T.indent(at);
              if (out2 && text.slice(mine.a, mine.b).trim() === text.slice(out2.a, out2.b).trim()) return put(mine.a, mine.b - mine.a, m[1] + ".lives < 1");
              return put(at, T.endOf(at) - at, "if (" + m[1] + ".lives < 1) {\n" + T.shifted(code.slice(at, T.endOf(at)), ind, ind + "  ") + "\n" + ind + "}");
            });
        });
      });
      each(new RegExp("(!?)\\s*(" + NAME + ")\\s*\\.\\s*isBlinking\\s*\\(", "g"), function (m) {
        if (blinkers.length && !who3.blinks[m[2]])
          say(m.index, m[0].length - 1, "Perguntas se o `" + m[2] + "` pisca, mas quem pisca é o `" + blinkers[0] + "`.", "Usa o mesmo nos dois: normalmente é o `player` que pisca.", "blink", function () {
            if (m[2] !== "player") return put(m.index + m[0].indexOf(m[2], m[1].length), m[2].length, blinkers[0]);
            var other = new RegExp("\\b" + esc(blinkers[0]) + "(?=\\s*\\.\\s*blink\\s*\\()", "g"), b, changes = [];
            while ((b = other.exec(text))) changes = changes.concat(put(b.index, blinkers[0].length, "player"));
            return changes;
          });
      });
      each(new RegExp("\\bif\\s*\\(\\s*(" + NAME + ")\\s*\\.\\s*isBlinking\\s*\\(\\s*\\)\\s*\\)\\s*\\{", "g"), function (m) {
        var open = m.index + m[0].length - 1;
        if (/\bloseLife\b|\bisTouching\b/.test(text.slice(open, matchClose(open, "{", "}"))))
          say(m.index, m[0].length - 1, "Falta o `!`, que quer dizer \"não\": assim só perdes vidas enquanto já estás a piscar.", "Escreve `if (!" + m[1] + ".isBlinking()) {`.", "blink", put(m.index + m[0].indexOf(m[1], m[0].indexOf("(")), 0, "!"));
      });
      each(new RegExp("(" + NAME + ")\\s*\\.\\s*blink\\s*\\(\\s*(\\d*)\\s*\\)", "g"), function (m) {
        var a = around(m.index);
        if (!m[2]) say(m.index, m[0].length, "`blink` precisa de saber durante quanto tempo.", "1000 é um segundo: `" + m[1] + ".blink(1000);`.", "blink", put(m.index + m[0].length - 1, 0, "1000"));
        else if (+m[2] < 100) say(m.index, m[0].length, "O tempo é em milésimos de segundo: com " + m[2] + " nem se vê.", "1000 é um segundo: `" + m[1] + ".blink(" + (+m[2] && +m[2] <= 10 ? m[2] : "1") + "000);`.", "blink", put(m.index + m[0].lastIndexOf(m[2]), m[2].length, (+m[2] && +m[2] <= 10 ? m[2] : "1") + "000"));
        if (always[a.fn] && !a.other && onlyBlinkConds(a)) say(m.index, m[0].length, "Assim o `" + m[1] + "` está sempre a piscar, e nunca perde vidas.", "Põe esta linha dentro do `if (player.isTouching(enemy)) { ... }`, a seguir ao `player.loseLife();`.", "blink", function () {
          var lost = new RegExp("(^|[^.\\w$])" + esc(m[1]) + "\\s*\\.\\s*loseLife\\s*\\(").exec(text), at = T.startOf(m.index), end = T.endOf(at);
          if (!lost || !around(lost.index + lost[1].length).conds.some(function (c) { return /isTouching/.test(c); })) return null;
          var others = count(new RegExp("\\b" + esc(m[1]) + "\\s*\\.\\s*blink\\s*\\(", "g")) > 1;   // it already blinks in the right place
          return others ? T.cut(at, end) : T.moved(at, end, T.after(T.startOf(lost.index + lost[1].length), code.slice(at, end)));
        });
      });
      var startLives = (/\.\s*lives\s*=\s*(\d+)/.exec(text) || [])[1];
      each(new RegExp("(" + NAME + ")\\s*\\.\\s*lives\\s*(===?|<)\\s*(\\d+)", "g"), function (m) {
        if (m[2] === "<" && m[3] === "0") say(m.index, m[0].length, "As vidas nunca ficam abaixo de 0.", "Escreve `" + m[1] + ".lives < 1`.", "no-lives", put(m.index, m[0].length, m[1] + ".lives < 1"));
        else if (m[2] !== "<" && m[3] !== "0" && m[3] === startLives) say(m.index, m[0].length, "Com " + m[3] + " vidas o jogo está a começar, não a acabar.", "Sem vidas é `" + m[1] + ".lives < 1`.", "no-lives", put(m.index, m[0].length, m[1] + ".lives < 1"));
      });
    }

    // A piece of the guide in the wrong place, when its function is already there: that says it better than the general tips.
    misplaced(code).forEach(function (w) {
      out = out.filter(function (o) { return o.breaks || o.line < w.line || o.line > w.last || !/fora das funções|duas vezes|é criado fora|fora do `|corre 60 vezes por segundo|só conta o último|está vazio|nunca a usas/.test(o.message); });
      out.push({ line: w.line, col: place(w.at).col, endCol: place(w.at).col + Math.max(1, (code.slice(w.at, w.to).split("\n")[0]).length), message: w.why + " " + w.todo, tip: w.why + "\n" + w.todo, doc: docOf(w.anchor), breaks: null, edits: w.edits });
    });
    // With brackets that don't match, what is inside what is only a guess: only the changes inside a line.
    if (brackets(code)) out.forEach(function (w) { if (!w.breaks && w.edits.some(function (e) { return /\n/.test(e.text + code.slice(e.from, e.to)); })) w.edits = []; });
    // A function that is inside another one: out of there.
    var nested = out.filter(function (w) { return w.breaks && w.breaks.name; });
    nested.forEach(function (w) { w.edits = change(function () { return movedOut(w.breaks.name, nested.map(function (n) { return n.breaks.name; })); }); });
    out.sort(function (a, b) { return a.line - b.line || a.col - b.col; });
    return out;
  }

  // ---- The code that is missing, to draw faintly in the editor (the student writes it, or accepts it) ----
  // The line after which something goes in a section (or where that section would be).
  function lastLineOf(lines, from, to) {   // the last line with something written, between two lines
    for (var i = to; i > from; i--) if ((lines[i - 1] || "").trim()) return i;
    return (lines[from] || "").trim() ? from : Math.min(from + 1, lines.length);
  }
  function placeFor(code, which) {
    var lines = code.split("\n"), bare = blank(code).split("\n"), s = sectionOf(code, which), i, depth = 0, depths = [];
    for (i = 0; i < bare.length; i++) {
      depth += (bare[i].match(/\{/g) || []).length - (bare[i].match(/\}/g) || []).length;
      depths.push(depth);   // at the end of each line
    }
    if (s) {
      var end = lines.length;
      for (i = s.line; i < lines.length; i++) if (HEADING.test(lines[i])) { end = i; break; }
      var at = lastLineOf(lines, s.line, end);
      if (!depths[at - 1]) return at;
    }
    var re = which === "functions" ? /^\s*(?:let|const|var)\s+run\s*=/ : /^\s*(?:let|const|var)\s+[\w$]+\s*=\s*function\b/;
    for (i = 0; i < bare.length; i++) if (re.test(bare[i])) return i;   // before run (or before the first function)
    return which === "functions" ? lines.length : 1;
  }
  // Inside start(), after its last line (0: there is no start).
  function placeInStart(code) {
    var lines = blank(code).split("\n"), open = -1, depth = 0;
    for (var i = 0; i < lines.length; i++) {
      if (open < 0) { if (!/^\s*(?:let|const|var)\s+start\s*=\s*function\b/.test(lines[i])) continue; open = i + 1; }
      depth += (lines[i].match(/\{/g) || []).length - (lines[i].match(/\}/g) || []).length;
      if (depth <= 0) return i + 1 > open ? lastLineOf(code.split("\n"), open, i) : 0;
    }
    return 0;
  }
  // A function nobody wrote yet: only its declaration (what goes inside is for the student; the guide explains it).
  function newFunction(name) { return "let " + name + " = function () {\n  \n};"; }
  // A function written inside another one, as it should be outside: back to the left, without the others inside it.
  // -> { text, cut }: cut is what to take out of the code to move it, { from, to, leave } (leave: the others stay where they were)
  function takenOut(name, code, inner) {
    var bare = blank(code);
    function find(n) {   // -> [start, end] in the code
      var m = new RegExp("\\b(?:let|const|var)\\s+" + n.replace(/\$/g, "\\$") + "\\s*=\\s*function\\b").exec(bare);
      if (!m) return null;
      for (var k = bare.indexOf("{", m.index), level = 0; k >= 0 && k < bare.length; k++) {
        if (bare[k] === "{") level++;
        else if (bare[k] === "}" && --level === 0) return [m.index, k + 1 + (bare[k + 1] === ";" ? 1 : 0)];
      }
      return null;
    }
    var at = find(name);
    if (!at) return null;
    var cuts = inner.map(find).filter(function (c) { return c && c[0] > at[0] && c[1] < at[1]; }).sort(function (a, b) { return b[0] - a[0]; });
    var text = code.slice(0, at[1]), from = at[0], last = text.length;
    // The whole lines, when there is nothing else on them.
    function wholeLines(c) {
      var a = code.lastIndexOf("\n", c[0] - 1) + 1, b = code.indexOf("\n", c[1]);
      if (b < 0) b = code.length;
      return code.slice(a, c[0]).trim() || code.slice(c[1], b).trim() ? c : [a, Math.min(b + 1, code.length)];
    }
    var all = wholeLines(at), leave = cuts.filter(function (c) {
      return !cuts.some(function (o) { return o !== c && o[0] < c[0] && o[1] > c[1]; });   // inside one that already stays
    }).reverse().map(function (c) { var w = wholeLines(c); return code.slice(w[0], w[1]); }).join("");
    cuts.forEach(function (c) {
      if (c[1] > last) return;   // inside one already taken out
      text = text.slice(0, c[0]).replace(/[ \t]*$/, "") + text.slice(c[1]).replace(/^[ \t]*\n/, "");
      last = c[0];
    });
    var indent = indentOf(code.slice(code.lastIndexOf("\n", from) + 1));
    text = text.slice(from).split("\n").map(function (l, i) {
      var spaces = /^[ \t]*/.exec(l)[0].replace(/\t/g, "  ");
      return i ? spaces.slice(Math.min(indent, spaces.length)) + l.trim() : l;
    }).filter(function (l) { return l.trim(); }).join("\n").replace(/\};?$/, "};");
    return { text: text, cut: { from: all[0], to: all[1], leave: leave } };
  }
  // Accepting what is drawn: the changes to the code, [{ from, to, text }] (places in the text of the code).
  function editsFor(code, ghosts) {
    var out = [];
    ghosts.forEach(function (g) {
      var at = 0;
      for (var n = 0; n < g.after && at >= 0; n++) at = code.indexOf("\n", at + (n ? 1 : 0));
      if (at < 0) at = code.length;
      out.push({ from: at, to: at, text: g.after ? "\n" + g.text : g.text + "\n" });
      if (g.cut) out.push({ from: g.cut.from, to: g.cut.to, text: g.cut.leave });
    });
    return out;
  }

  function escName(name) { return name.replace(/\$/g, "\\$"); }
  function missingName(text) { return (/^(?:Uncaught )?(?:ReferenceError: )?([\w$]+) is not defined/.exec(text || "") || [])[1] || ""; }

  // Functions called that nobody wrote: the game stops when it gets there. -> [{ name, line }]
  function missingFunctions(code) {
    var text = blank(code), known = {}, seen = {}, out = [], m;
    var re = /([A-Za-z_$][\w$]*)\s*=(?![=>])|\b(?:let|const|var|function|class)\s+([A-Za-z_$][\w$]*)/g;
    while ((m = re.exec(text))) known[m[1] || m[2]] = true;
    re = /\(([^()]*)\)\s*(?:=>|\{)/g;
    while ((m = re.exec(text))) m[1].split(",").forEach(function (p) { known[p.trim()] = true; });
    re = /(^|[^.\w$])([A-Za-z_$][\w$]*)\s*\(/g;
    while ((m = re.exec(text))) {
      var name = m[2], at = m.index + m[1].length;
      re.lastIndex = m.index + m[0].length - 1;
      if (seen[name] || known[name] || isKeyword(name) || /^(if|let|else|for|function|while|return)$/i.test(name) && name !== name.toLowerCase() || /^(switch|catch|with|super|await|async|yield|delete|void|in|of)$/.test(name)) continue;
      if (GLOBALS.indexOf(name) >= 0 || OBJECT_ONLY.indexOf(name) >= 0 || ownerOf(name) || typeof window[name] === "function") continue;
      if (/\bfunction\s*$/.test(text.slice(0, at)) || /^[^()]*\)\s*\{/.test(text.slice(m.index + m[0].length))) continue;   // left() { ... }
      seen[name] = true;
      out.push({ name: name, line: text.slice(0, at).split("\n").length });
    }
    return out;
  }

  /*  Everything that stops the game, in the order to fix it:
        1. what breaks the code itself (if (...) [ ... ], a missing bracket...): nothing else makes sense before that
        2. the error that stopped the game
        3. the ones that would stop it next (functions that don't exist, or are inside another one)
      reported: the errors the game gave, [{ text, line }].
      -> [{ key, text, line, hint, doc, marks, ghosts }]
         key: the same problem keeps its key while the code changes
         brackets: it is about brackets, so it can be read again while the code is still broken
         ghosts: the code that is missing and where, [{ after: line, text, cut? }] (or [])
         edits: the change that solves it, to draw in the editor (see applied), or [] when it is the student who decides */
  function problems(code, reported, win) {
    var syntaxList = [], stopped = [], next = [], seen = {}, nested = {}, tips = safely(lint, function () { return []; })(code);
    function build(key, text, line) {
      line = quoteLine(text, code, line);
      var o = { code: code, line: line, win: win }, where = marks(text, o), hint = explain(text, o), edits = hintChange, ghosts = ghostsOf(text, line);
      // A bracket: the browser only notices later (at the end of the code); the line is the one where it goes.
      if (/SyntaxError/.test(text) && repaired(code)) line = where.fix.line;
      if (ghosts.length) edits = editsFor(code, ghosts);
      // The tip about the same line knows how to solve it.
      if (!edits.length && /not a function|undefined|null|not defined|precisa de uma função/.test(text))
        edits = tips.filter(function (w) { return w.line === line && w.edits.length || /A `start` nunca corre/.test(hint) && /^Falta começar/.test(w.message) || /recebe só o nome da função/.test(hint) && /^Aqui vai só o nome/.test(w.message); }).map(function (w) { return w.edits; })[0] || [];
      // player is undefined because it was created with let inside start(), or never created: the tip is on another line.
      var empty = !edits.length && (/^`([\w$]+)` (?:ainda )?está vazia/.exec(hint) || [])[1];
      if (empty) edits = tips.filter(function (w) { return w.edits.length && (w.message.indexOf("`let " + empty + "` aqui") > 0 || w.message.indexOf("`" + empty + "` nunca recebe") === 0); }).map(function (w) { return w.edits; })[0] || [];
      return { key: key, brackets: key === "syntax" && isBracketMessage(text) && !!brackets(code), text: text, line: line, hint: hint, doc: docFor(text, o), marks: where, ghosts: ghosts, edits: edits };
    }
    function ghostsOf(text, line) {
      var name = missingName(text), hint = name && explain(text, { code: code, line: line, win: win });
      if (!hint) return [];
      if (/ainda não escreveste essa função/.test(hint)) return [{ after: placeFor(code, "functions"), text: newFunction(name) }];
      if (/nenhuma lista/.test(hint)) return [{ after: placeFor(code, "variables"), text: "let " + name + " = newList();" }];
      if (/nenhuma variável/.test(hint)) {
        var start = placeInStart(code), out = [{ after: placeFor(code, "variables"), text: "let " + name + ";" }];
        if (start) out.push({ after: firstUse(name) || start, text: "  " + name + " = " + drawOf(name) + ";" });
        return out;
      }
      return [];
    }
    // In start(), the line before the first one about an object (0: none): it has to be created there.
    function firstUse(name) {
      var bare = blank(code).split("\n"), from = bare.findIndex(function (l) { return /^\s*(?:let|const|var)\s+start\s*=\s*function\b/.test(l); }), to = placeInStart(code);
      for (var n = from + 1; from >= 0 && n < to; n++) if (new RegExp("^\\s*" + escName(name) + "\\s*\\.").test(bare[n])) return n;
      return 0;
    }
    function push(list, p) { if (!seen[p.key]) { seen[p.key] = true; list.push(p); } }

    // getTouching(coins) gave null, and the reason is somewhere else: the ; after the if, the list that is no longer a list...
    function causeOf(line) {
      return tips.filter(function (w) {
        return w.line === line && /getTouching/.test(w.message) || w.line < line && w.line > line - 5 && /^Tira o `;`/.test(w.message) || /deixa de ser a lista/.test(w.message);
      })[0];
    }
    // The line of the error is a piece in the wrong place, or it is in a function that was called outside.
    function placed(line, text) {
      if (!line && !/add\(\) recebe/.test(text) || !/undefined|is not defined|before initialization|add\(\) recebe/.test(text)) return null;
      return misplaced(code).filter(function (w) {
        var name = missingName(text), early = (/Cannot access '([\w$]+)' before/.exec(text) || [])[1];
        if (early) return w.key === "place:let:" + early;
        if (name) return w.missing === name && line >= w.line && line <= w.last;
        if (!line) return /\.add\(/.test(w.key);
        return line >= w.line && line <= w.last || w.calls && line >= lineFor(w.calls.from) && line <= lineFor(w.calls.to);
      })[0] || null;
    }
    function lineFor(at) { return code.slice(0, at).split("\n").length; }
    var breaking = tips.filter(function (w) { return w.breaks; });
    var squares = breaking.filter(function (w) { return w.breaks.edits; });
    // (a [ that is one mistake, and the rest of the function says it was another one)
    if (squares.length && syntaxError(applied(code, squares.reduce(function (all, w) { return all.concat(w.edits); }, [])))) {
      var whole = repair(code);
      if (whole && !syntaxError(applied(code, whole.edits))) squares = [];
    }
    squares.forEach(function (w) {
      var places = w.breaks.edits.map(function (e) {
        var p = { line: e.line, col: e.col, endCol: e.col + 1, swap: true };
        if (e.to) { p.ghost = e.to; p.ghostCol = e.col; }
        return p;
      });
      push(syntaxList, { key: w.breaks.key, brackets: true, text: "", line: places[0].line, doc: w.doc, ghosts: [], edits: w.edits,
                         hint: blockHint(w.line, w.breaks.of, w.breaks.edits), marks: { fix: places[0], open: null, more: places.slice(1) } });
    });
    // The same function twice, pasted from the guide: what to keep of each one.
    var doubles = twice(code).filter(function (d) { return d.what === "fn" && !d.inside; });
    doubles.forEach(function (d) {
      push(syntaxList, { key: "twice:" + d.name, text: "SyntaxError: Identifier '" + d.name + "' has already been declared", line: d.line, doc: docOf(stepOf(d.name)), ghosts: [],
                         edits: d.join ? d.join.edits : [], hint: twiceHint(d), marks: { fix: { line: d.line }, open: null } });
    });
    // With brackets that don't match, what is inside what is only a guess.
    if (!brackets(code)) {
      var names = breaking.filter(function (w) { return w.breaks.name; }).map(function (w) { return w.breaks.name; });
      breaking.forEach(function (w) {
        var name = w.breaks.name, out = name && takenOut(name, code, names.filter(function (n) { return n !== name; }));
        if (!name) return;
        nested[w.breaks.key] = {
          key: w.breaks.key, text: name + " is not defined", line: w.line, doc: w.doc,
          hint: explain(name + " is not defined", { code: code, line: w.line }),
          marks: { fix: { line: w.line, col: w.col, endCol: w.endCol }, open: null },
          ghosts: out ? [{ after: placeFor(code, "functions"), text: out.text, cut: out.cut, moved: true }] : [], edits: w.edits
        };
      });
    }
    (reported || []).forEach(function (r) {
      var text = String(r.text || ""), name = missingName(text);
      if (/SyntaxError/.test(text)) {
        // The [ of the if explains it better than what the browser found after it.
        if (squares.some(function (w) { return !r.line || w.line <= r.line; })) return;
        if (doubles.some(function (d) { return text.indexOf("'" + d.name + "' has already") > 0; })) return;
        push(syntaxList, build("syntax", text, r.line));
      } else if (/of null|is null/.test(text) && causeOf(r.line)) {
        var w = causeOf(r.line);
        push(stopped, { key: "cause:" + w.message.replace(/\d+/g, ""), text: text, line: w.line, doc: w.doc, ghosts: [], edits: w.edits, hint: w.tip.replace("\n", "\n→ "),
                        marks: { fix: { line: w.line, col: w.col, endCol: w.endCol }, open: null } });
      } else if (placed(r.line, text)) {
        var pl = placed(r.line, text);
        push(stopped, { key: pl.key, text: text, line: pl.line, doc: docOf(pl.anchor), ghosts: [], edits: pl.edits, hint: pl.why + "\n→ " + pl.todo, marks: { fix: { line: pl.line }, open: null } });
      } else if (stopped.length && /of undefined|is undefined/.test(text)) return;   // start() stopped halfway: what is empty after that is not another mistake
      else if (name) push(stopped, nested["fn:" + name] || build("fn:" + name, text, r.line));
      else push(stopped, build(text + ":" + (r.first || r.line || 0), text, r.line));   // (first: the line it had when the game ran)
    });
    if (!brackets(code)) {
      Object.keys(nested).forEach(function (k) { push(next, nested[k]); });
      missingFunctions(code).forEach(function (f) { push(next, build("fn:" + f.name, "ReferenceError: " + f.name + " is not defined", f.line)); });
    }
    next.sort(function (a, b) { return a.line - b.line; });
    return syntaxList.concat(stopped, next);
  }

  // An error of the last run that is no longer in the code ("enemy is not defined", and now there is a let enemy).
  function isFixed(text, code) {
    var name = missingName(text), bare = blank(code);
    if (!name) return /SyntaxError/.test(text || "");   // (only asked when the code can be read again)
    if (!new RegExp("(^|[^.\\w$])" + escName(name) + "(?![\\w$])").test(bare)) return true;
    var re = new RegExp("\\b(?:let|const|var|function)\\s+" + escName(name) + "(?![\\w$])", "g"), m;
    while ((m = re.exec(bare))) {
      var before = bare.slice(0, m.index);
      if ((before.match(/\{/g) || []).length === (before.match(/\}/g) || []).length) return true;
    }
    return false;
  }

  // Pixel icons of the messages, inline so that they take the colour of the text (the files are in img/icons).
  // Font Awesome Pro 7.3.1 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license (Commercial License) Copyright 2026 Fonticons, Inc.
  function icon(d) {
    return '<svg class="pix" viewBox="56 56 560 560" width="20" height="20" fill="currentColor" shape-rendering="crispEdges" ' +
      'aria-hidden="true" style="vertical-align:-5px;margin-right:4px"><path d="' + d + '"/></svg> ';
  }
  var INFO = icon("M308 168L308 224L364 224L364 168L308 168zM252 280L252 336L308 336L308 448L252 448L252 504L420 504L420 448L364 448L364 280L252 280z");   // without its circle (the button is the circle), and one pixel taller, like the ?
  // "Mostrar no código": the head of a robot
  var SHOW = '<svg class="pix" viewBox="0 0 24 24" width="18" height="18" fill="currentColor" shape-rendering="crispEdges" aria-hidden="true" style="vertical-align:-4px;margin-right:4px"><path d="M17 4h-4v2h9v6h2v2h-2v8H2v-8H0v-2h2V6h9V2h6v2ZM4 20h16V8H4v12Zm11-2H9v-2H7v-2h10v2h-2v2Zm-5-6H8v-2h2v2Zm6 0h-2v-2h2v2Z"/></svg> ';
  var LEFT = icon("M392 84L392 140L448 140L448 84L392 84zM336 140L336 196L392 196L392 140L336 140zM280 196L280 252L336 252L336 196L280 196zM224 252L224 308L280 308L280 252L224 252zM168 308L168 364L224 364L224 308L168 308zM224 364L224 420L280 420L280 364L224 364zM280 420L280 476L336 476L336 420L280 420zM336 476L336 532L392 532L392 476L336 476zM392 532L392 588L448 588L448 532L392 532z");
  var RIGHT = icon("M224 84L224 140L280 140L280 84L224 84zM280 140L280 196L336 196L336 140L280 140zM336 196L336 252L392 252L392 196L336 196zM392 252L392 308L448 308L448 252L392 252zM448 308L448 364L504 364L504 308L448 308zM392 364L392 420L448 420L448 364L392 364zM336 420L336 476L392 476L392 420L336 420zM280 476L280 532L336 532L336 476L280 476zM224 532L224 588L280 588L280 532L224 532z");
  var CHECK = icon("M560 112L560 168L616 168L616 112L560 112zM504 168L504 224L560 224L560 168L504 168zM448 224L448 280L504 280L504 224L448 224zM392 280L392 336L448 336L448 280L392 280zM336 336L336 392L392 392L392 336L336 336zM56 392L56 448L112 448L112 392L56 392zM280 392L280 448L336 448L336 392L280 392zM112 448L112 504L168 504L168 448L112 448zM224 448L224 504L280 504L280 448L224 448zM168 504L168 560L224 560L224 504L168 504z");
  var CLOSE = icon("M168 168h56v56h-56zM168 448h56v56h-56zM224 224h56v56h-56zM224 392h56v56h-56zM280 280h56v56h-56zM280 336h56v56h-56zM336 280h56v56h-56zM336 336h56v56h-56zM392 224h56v56h-56zM392 392h56v56h-56zM448 168h56v56h-56zM448 448h56v56h-56z");
  // The bug and the hand have two colours of their own, white with a black outline; size: how many pixels wide and tall, 1px each.
  function drawing(size, white, black) {
    return '<svg class="pix" viewBox="0 0 ' + size + " " + size + '" width="' + size + '" height="' + size + '" shape-rendering="crispEdges" aria-hidden="true" style="vertical-align:-4px;margin-right:4px">' +
      '<path fill="#fff" d="' + white + '"/><path fill="#000" d="' + black + '"/></svg> ';
  }
  var BUG = drawing(15, "M4 1h1v1h-1zM10 1h1v1h-1zM5 2h5v1h-5zM1 3h1v1h-1zM5 3h5v1h-5zM13 3h1v1h-1zM2 4h1v1h-1zM12 4h1v1h-1zM3 5h4v1h-4zM8 5h4v1h-4zM4 6h3v1h-3zM8 6h3v1h-3zM1 7h6v1h-6zM8 7h6v1h-6zM4 8h3v1h-3zM8 8h3v1h-3zM4 9h3v1h-3zM8 9h3v1h-3zM3 10h4v1h-4zM8 10h4v1h-4zM2 11h1v1h-1zM4 11h3v1h-3zM8 11h3v1h-3zM12 11h1v1h-1zM1 12h1v1h-1zM5 12h2v1h-2zM8 12h2v1h-2zM13 12h1v1h-1zM6 13h3v1h-3z",
    "M3 0h3v1h-3zM9 0h3v1h-3zM3 1h1v1h-1zM5 1h5v1h-5zM11 1h1v1h-1zM1 2h1v1h-1zM3 2h2v1h-2zM10 2h2v1h-2zM13 2h1v1h-1zM0 3h1v1h-1zM2 3h3v1h-3zM10 3h3v1h-3zM14 3h1v1h-1zM1 4h1v1h-1zM3 4h9v1h-9zM13 4h1v1h-1zM2 5h1v1h-1zM7 5h1v1h-1zM12 5h1v1h-1zM1 6h3v1h-3zM7 6h1v1h-1zM11 6h3v1h-3zM0 7h1v1h-1zM7 7h1v1h-1zM14 7h1v1h-1zM1 8h3v1h-3zM7 8h1v1h-1zM11 8h3v1h-3zM3 9h1v1h-1zM7 9h1v1h-1zM11 9h1v1h-1zM2 10h1v1h-1zM7 10h1v1h-1zM12 10h1v1h-1zM1 11h1v1h-1zM3 11h1v1h-1zM7 11h1v1h-1zM11 11h1v1h-1zM13 11h1v1h-1zM0 12h1v1h-1zM2 12h3v1h-3zM7 12h1v1h-1zM10 12h3v1h-3zM14 12h1v1h-1zM1 13h1v1h-1zM4 13h2v1h-2zM9 13h2v1h-2zM13 13h1v1h-1zM5 14h5v1h-5z");
  var HAND = drawing(17, "M7 2h2v1h-2zM6 3h3v1h-3zM4 4h4v1h-4zM3 5h4v1h-4zM2 6h14v1h-14zM1 7h15v1h-15zM1 8h3v1h-3zM7 8h3v1h-3zM1 9h10v1h-10zM1 10h3v1h-3zM7 10h4v1h-4zM1 11h9v1h-9zM1 12h3v1h-3zM6 12h5v1h-5zM3 13h6v1h-6zM5 14h5v1h-5z",
    "M7 1h2v1h-2zM6 2h1v1h-1zM9 2h1v1h-1zM4 3h2v1h-2zM9 3h1v1h-1zM3 4h1v1h-1zM8 4h1v1h-1zM2 5h1v1h-1zM7 5h9v1h-9zM0 6h2v1h-2zM16 6h1v1h-1zM0 7h1v1h-1zM16 7h1v1h-1zM0 8h1v1h-1zM4 8h3v1h-3zM10 8h6v1h-6zM0 9h1v1h-1zM11 9h1v1h-1zM0 10h1v1h-1zM4 10h3v1h-3zM11 10h1v1h-1zM0 11h1v1h-1zM10 11h2v1h-2zM0 12h1v1h-1zM4 12h2v1h-2zM11 12h1v1h-1zM0 13h3v1h-3zM9 13h2v1h-2zM3 14h2v1h-2zM10 14h1v1h-1zM5 15h5v1h-5z");

  // An icon as a picture in Markdown, for the hover of the code editor (it takes no SVG).
  function toMarkdown(svg) {
    var size = /width="(\d+)"/.exec(svg)[1];
    var file = svg.trim().replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" ');
    return "![|width=" + size + ",height=" + size + "](data:image/svg+xml;base64," + btoa(file) + ")";
  }

  // `code` becomes <code>; "\n→ what to do" goes on its own line, as (hand) <span class="todo">what to do</span> (highlighted), both in <span class="do">.
  // What to do that ends with an example ("Cria-a ...: `let x = ...;`"): the example goes on a line of its own.
  function exampleApart(hint) { return String(hint).replace(/(\n→ [\s\S]*:) (`[^`]{4,}`)\.?$/, "$1\n$2"); }
  function toHtml(hint) {
    var esc = exampleApart(hint).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    esc = esc.replace(/`([^`]+)`/g, "<code>$1</code>");
    var k = esc.indexOf("\n→ ");
    return k < 0 ? esc : esc.slice(0, k) + '<br><span class="do">' + HAND + '<span class="todo">' +
      esc.slice(k + 3).replace(/\n(<code>[^\n]*<\/code>)$/, '<span style="display:block;margin-top:3px">$1</span>') + "</span></span>";
  }

  /*  Where in the documentation to read about an error:
        { anchor: "blocos", page: "javascript/javascript.md", hash: "blocos", label: "Blocos de código { }" }, or null.
      anchor names the topic; page is a file in students/, and hash the place in it. */
  var DOCS = {
    blocos: ["javascript/javascript.md", "blocos", "Blocos de código { }"],
    variaveis: ["javascript/variables.md", "variaveis", "Variáveis"],
    funcoes: ["javascript/functions.md", "funcoes", "Funções"],
    "objetos-js": ["javascript/objects.md", "objetos-js", "Objetos"],
    "game-start": ["reference/game.md", "startgamestart", "start"],
    "game-run": ["reference/game.md", "onupdatefunção", "run"],
    // the guide's steps that create each function of the game rules (see ruleFor), and the objects
    catchCoin: ["session-1/coins.md", "cria-uma-função-para-apanhar-moedas-catchcoin", "Cria uma função para apanhar moedas"],
    bounceEnemy: ["session-2/bounce.md", "cria-uma-função-para-o-inimigo-ressaltar-bounceenemy", "Cria uma função para o inimigo ressaltar"],
    touchEnemy: ["session-2/game-over.md", "cria-uma-função-para-o-inimigo-apanhar-o-player-touchenemy", "Cria uma função para o inimigo apanhar o player"],
    move: ["session-1/arrows.md", "a-função-move", "A função move"],
    "move-walls": ["session-2/walls.md", "o-que-tens-de-fazer", "Limites do ecrã"],
    keys: ["session-1/arrows.md", "as-setas", "As setas"],
    regras: ["javascript/functions.md", "uma-função-para-cada-regra", "Uma função para cada regra"],
    coin: ["session-1/create-coin.md", "cria-uma-moeda", "Cria uma moeda"],
    enemy: ["session-2/bounce.md", "cria-um-inimigo", "Cria um inimigo"],
    "objeto-funcoes": ["javascript/objects.md", "as-suas-funções", "As funções de um objeto"],
    "variaveis-mudar": ["javascript/variables.md", "mudar", "Mudar uma variável"],
    "variaveis-topo": ["javascript/variables.md", "no-topo-do-ficheiro", "Variáveis no topo do ficheiro"],
    "objetos-criar": ["javascript/objects.md", "criar", "Criar um objeto"],
    "if": ["javascript/if.md", "se", "if"],
    "else": ["javascript/if.md", "senão", "else"],
    "ref-draw": ["reference/draw.md", "", "Draw"],
    "ref-game": ["reference/game.md", "", "Game"],
    "ref-keyboard": ["reference/keyboard.md", "", "Keyboard"],
    "ref-objects": ["reference/objects.md", "", "As funções dos objetos"],
    points: ["session-1/points.md", "adiciona-pontos", "Adiciona pontos"],
    speed: ["session-1/arrows.md", "a-velocidade", "A velocidade"],
    lives: ["session-3/lives.md", "dá-vidas-ao-player", "Dá vidas ao player"],
    blink: ["session-3/lives.md", "atualiza-a-tua-função-touchenemy", "Atualiza a tua função touchEnemy"],
    "no-lives": ["session-3/lives.md", "sem-vidas-game-over", "Sem vidas, game over"],
    list: ["session-3/coins.md", "cria-uma-lista", "Cria uma lista"],
    "touch-list": ["session-3/coins.md", "atualiza-a-tua-função-catchcoin", "Atualiza a tua função catchCoin"],
    picture: ["session-3/picture.md", "troca-o-quadrado-por-uma-imagem", "Adiciona imagens"],
    walls: ["session-2/walls.md", "condição", "Limites do ecrã"],
    "walls-coord": ["session-2/walls.md", "coordenada-pretendida", "Coordenada pretendida"],
    bounce: ["session-2/bounce.md", "verifica-se-bate-na-parede", "Verifica se bate na parede"],
    faster: ["session-2/bounce.md", "velocidade-do-inimigo", "Muda a velocidade do inimigo"],
    gameover: ["session-2/game-over.md", "ativa-o-game-over", "Ativa o game over"],
    restart: ["session-2/game-over.md", "recomeça-o-jogo", "Recomeça o jogo"]
  };
  function docOf(anchor) {
    var d = anchor && DOCS[anchor];
    return d ? { anchor: anchor, page: d[0], hash: d[1], label: d[2] } : null;
  }
  // For brackets: the step of the guide with the function they are in, to compare.
  function stepIn(code, r) {
    var before = blank(code).slice(r.from, r.list[0].from), name = "", m, re = /(?:\b(?:let|const|var)\s+|^[ \t]*)([\w$]+(?:\.move)?)\s*=\s*function\b|\b(Keyboard)\s*\.\s*on/gm;
    before += (blank(code).slice(r.list[0].from).split("\n")[0] || "");
    while ((m = re.exec(before))) name = m[1] || m[2];
    if (name === "Keyboard") return /\benter\s*:/.test(r.text) ? "restart" : "keys";
    if (/\.move$/.test(name)) return /staysOnScreen/.test(r.text) ? "move-walls" : "move";
    return name && stepOf(name) !== "regras" ? stepOf(name) : "blocos";
  }
  function docFor(message, options) {
    options = options || {};
    message = String(message || "").replace(/^Uncaught /, "");
    var code = options.code || "", line = options.line || 0;
    var anchor = "", m;
    try {
      var isSyntax = /SyntaxError|Unexpected|missing .* (after|before)|Invalid or unexpected|has already been declared|unterminated|Illegal/i.test(message);
      if (/não consegui carregar a imagem/.test(message)) return docOf("ref-draw");
      if (/loop\(\) precisa|add\(\) recebe|\.add is not a function|\(reading 'add'\)/.test(message)) return docOf("list");
      if ((m = /^(?:ReferenceError: )?([\w$]+) is not defined/.exec(message))) {
        var names = listsIn(blank(code));
        if (names.indexOf(m[1] + "s") >= 0) return docOf("touch-list");
        if (new RegExp("\\b" + m[1].replace(/\$/g, "\\$") + "\\s*\\.\\s*add\\s*\\(").test(code)) return docOf("list");
        if (!ownerOf(m[1]) && OBJECT_ONLY.indexOf(m[1]) < 0 && new RegExp("(^|[^.\\w$])" + m[1].replace(/\$/g, "\\$") + "\\s*\\(").test(lineOf(code, line)))
          return docOf(closest(m[1], ["function"]) ? "funcoes" : (ruleOfName(m[1]) || "funcoes"));
      }
      if (/função start: game\.start/.test(message)) anchor = "game-start";
      else if (/função run: game\.run/.test(message)) anchor = "game-run";
      var src = lineOf(code, line);
      if (/has already been declared/i.test(message)) anchor = "variaveis-mudar";
      else if (/before initialization/i.test(message)) anchor = "variaveis-topo";
      else if (isSyntax && /\bif\s*[^(\s]/.test(src) && !/\bif\s*\(/.test(src)) anchor = "if";
      else if (isSyntax && /\belse\s*\(|Unexpected token '?else/.test(src + message)) anchor = "else";
      else if (isSyntax && /Unexpected identifier/i.test(message) && /^\s*[\w$]+\s*:/.test(src) && line > 1)
        anchor = /Keyboard\s*\.\s*on/.test(code) ? "ref-keyboard" : "objetos-criar";
      else if (isSyntax && line && spotIn(src)) anchor = "objetos-js";
      else if (isSyntax && /([\w$"'`)\]}])\s+([A-Za-z_$][\w$]*)\s*:/.test(src)) anchor = "objetos-criar";
      else if (isSyntax && isBracketMessage(message)) { explain(message, options); anchor = repaired(code) ? stepIn(code, LAST.found) : "blocos"; }
      else if ((m = /([\w$]+) is not defined/.exec(message)) && m[1].length >= 5 && closest(m[1], ["function"])) anchor = "funcoes";
      else if ((m = /([\w$]+) is not defined/.exec(message)) && OBJECT_ONLY.indexOf(m[1]) >= 0) anchor = "objeto-funcoes";
      else if (/^(?:ReferenceError: )?(score|points) is not defined/.test(message)) anchor = "points";
      else if ((m = /^(?:ReferenceError: )?([\w$]+) is not defined/.exec(message)) && ownerOf(m[1]))
        anchor = m[1] === "gameOver" ? "gameover" : m[1] === "restart" ? "restart" : { Draw: "ref-draw", Game: "ref-game", Keyboard: "ref-keyboard" }[ownerOf(m[1])];
      else if ((m = /^(?:ReferenceError: )?([\w$]+) is not defined/.exec(message)) && /^(enem|coin)/i.test(m[1])) anchor = /^coin/i.test(m[1]) ? "coin" : "enemy";
      else if (/is not defined/i.test(message)) anchor = "variaveis";
      else if (/Game\.isGameOver is not a function/.test(message)) anchor = "restart";
      else if (/Game\.game[oO]ver is not a function|Game\.GameOver is not a function/.test(message)) anchor = "gameover";
      else if ((m = /^(?:TypeError: )?(?:\w+\.prototype\.)?([\w$]+)\.[\w$]+ is not a function/.exec(message)))
        anchor = { Draw: "ref-draw", Game: "ref-game", Keyboard: "ref-keyboard" }[m[1]] || (LIBRARY.indexOf(m[1]) < 0 ? "ref-objects" : "funcoes");
      else if (/is not a function/i.test(message)) anchor = "funcoes";
      else if (/Cannot (read|set) propert|of undefined|of null/i.test(message)) {
        // The line outside the functions: to the step that creates the function it belongs in.
        var before = blank(code).split("\n").slice(0, Math.max(0, line - 1)).join("\n");
        var outside = line && (before.match(/\{/g) || []).length === (before.match(/\}/g) || []).length;
        var rule = ruleFor(src);
        var prop = (/\((?:reading|setting) '([^']+)'\)/.exec(message) || [])[1];
        var owner = prop ? (new RegExp("([\\w$]+)\\s*\\.\\s*" + prop.replace(/\$/g, "\\$") + "\\b").exec(src) || [])[1] : "";
        if (outside && owner) anchor = rule ? rule.anchor : "regras";
        else if (/null/.test(message) && /getTouching\s*\(/.test(src)) anchor = "catchCoin";
        else if (/^coins?$/i.test(owner || "")) anchor = "coin";
        else if (/^enem/i.test(owner || "")) anchor = "enemy";
        else anchor = "objetos-js";
      }
    } catch (e) {
      anchor = "";
    }
    return docOf(anchor);
  }

  // A mistake in here must never hide the student's: without an explanation, the error shows as the browser said it.
  function safely(work, otherwise) {
    return function () {
      try { return work.apply(null, arguments); } catch (e) {
        if (window.console) console.warn("tumo-errors:", e);
        return otherwise.apply(null, arguments);
      }
    };
  }
  function asReported(code, reported) {
    return (reported || []).map(function (r) {
      var syntax = /SyntaxError/.test(r.text);
      return { key: syntax ? "syntax" : missingName(r.text) ? "fn:" + missingName(r.text) : r.text + ":" + (r.first || r.line || 0), brackets: syntax, text: String(r.text), line: r.line || 0, hint: "", doc: null, marks: null, ghosts: [], edits: [] };
    });
  }
  var safeLint = safely(lint, function () { return []; });
  var safeProblems = safely(problems, asReported);
  window.TumoErrors = { twice: twice, misplaced: misplaced, BUG: BUG, INFO: INFO, SHOW: SHOW, LEFT: LEFT, RIGHT: RIGHT, HAND: HAND, CHECK: CHECK, CLOSE: CLOSE, toMarkdown: toMarkdown, exampleApart: exampleApart, explain: explain, marks: marks, lint: safeLint, problems: safeProblems, editsFor: editsFor, applied: applied, hunks: hunks, solves: safely(solves, function () { return false; }), isFixed: isFixed, toHtml: toHtml, brackets: brackets, docFor: docFor };
})();
