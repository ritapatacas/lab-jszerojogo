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
    Game: ["createGame", "startGame", "onUpdate", "gameOver", "restart", "clear", "stopGame", "delay", "createBackground", "getObjects", "randomPosition"],
    Draw: ["square", "rectangle", "circle", "triangle", "image", "text"],
    Keyboard: ["onHold", "onDown", "onUp", "onKeyDown", "onKeyUp", "isPressed", "wasPressed"]
  };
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

  // Where the closing bracket of a block that was never closed should go, from the indentation:
  // the block ends before the first line that goes back to the indentation of the line that opened it.
  // -> { line, blank: true } (an empty line, where it can be written) or { line, blank: false } (write it before this line)
  function closingPlace(code, openLine) {
    var lines = blank(code).split("\n");
    var indent = indentOf(lines[openLine - 1] || "");
    var next = lines.length + 1, lastContent = openLine;
    for (var j = openLine + 1; j <= lines.length; j++) {
      var t = lines[j - 1];
      if (!t.trim()) continue;
      if (indentOf(t) <= indent) { next = j; break; }
      lastContent = j;
    }
    if (lastContent + 1 < next || next > lines.length) {
      var at = Math.min(lastContent + 1, lines.length);
      if (!(lines[at - 1] || "").trim()) return { line: at, blank: true, indent: indent };
    }
    return { line: Math.min(next, lines.length), blank: false, indent: indent };
  }

  // The block that was never closed, read from the indentation: a "{" at the end of a line whose block
  // goes back to its indentation on a line that doesn't start with "}". -> { open: "{", line, col } | null
  // (Counting alone would blame the wrong one: the "};" of game.run closes an "if" left open inside it.)
  function unclosedByIndent(code) { return unclosedAt(code, false) || unclosedAt(code, true); }
  // strict: the } has to be at the same indentation as the line that opens (the "};" of the function doesn't close the if).
  function unclosedAt(code, strict) {
    var lines = blank(code).split("\n");
    for (var i = 0; i < lines.length; i++) {
      var t = lines[i], k = t.search(/[{(\[]\s*$/);
      if (k < 0) continue;
      var indent = indentOf(t), ok = false;
      for (var j = i + 1; j < lines.length; j++) {
        var u = lines[j];
        if (!u.trim()) continue;
        if (indentOf(u) <= indent) { ok = /^\s*[}\])]/.test(u) && (!strict || indentOf(u) === indent); break; }
      }
      if (j >= lines.length) ok = false;   // the file ends inside the block
      if (!ok) return { open: t[k], line: i + 1, col: k + 1 };
    }
    return null;
  }

  // brackets(), but for a bracket left open, the one the indentation points at (when there is one).
  function bracketProblem(code) {
    var b = brackets(code);
    if (b && (b.open && !b.extra && !b.wrong || b.wrong)) {
      var byIndent = unclosedByIndent(code);
      if (byIndent) return byIndent;
    }
    return b;
  }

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

  // "if (player.isTouching(coin) {": a ( not closed before the { on the same line. -> { line, col } (where the ) goes) | null
  function parenBeforeBrace(code, b) {
    if (!b || b.open !== "(" || !(b.wrong || !b.extra)) return null;
    var line = b.wrong ? b.openLine : b.line, col = b.wrong ? b.openCol : b.col;
    var t = blank(code).split("\n")[line - 1] || "", k = t.lastIndexOf("{");
    if (k < col) return null;
    if ((t.match(/\(/g) || []).length <= (t.match(/\)/g) || []).length) return null;
    // add(Draw.circle({ ... });   the { is an object inside the ( ): what is missing is a ) at the end.
    if (/[(,]\s*$/.test(t.slice(0, k)) || /\bfunction\s*\([^()]*\)\s*$/.test(t.slice(0, k))) {
      if (!/\}/.test(t.slice(k))) return null;
      var e = t.replace(/\s*;?\s*$/, "").length;
      return { line: line, col: e + 1, end: true };
    }
    var j = k;
    while (j > 0 && /\s/.test(t[j - 1])) j--;
    return { line: line, col: j + 1 };
  }

  // Keyboard.onHold({ ... };   loop(5, function () { ... };   the } closes the block, but the ( of the call is still open.
  // -> { line, col, name, openLine, openCol, semi } | null
  function callClose(code) {
    var b = brackets(code);
    if (!b || b.extra || b.open !== "(") return null;
    var lines = blank(code).split("\n"), line = b.wrong ? b.openLine : b.line, col = b.wrong ? b.openCol : b.col, head = lines[line - 1];
    var name = (/([\w$.]+)\s*$/.exec(head.slice(0, col - 1)) || [])[1];
    if (!name || !/\{\s*$/.test(head) || !/^\s*(?:\{|[^()]*,\s*\{|[^()]*\bfunction\s*\([^()]*\)\s*\{)\s*$/.test(head.slice(col))) return null;
    var level = 0;
    for (var i = line - 1; i < lines.length; i++)
      for (var k = i === line - 1 ? col : 0; k < lines[i].length; k++) {
        if (lines[i][k] === "{") level++;
        else if (lines[i][k] === "}" && --level === 0)
          return /^\s*\)/.test(lines[i].slice(k + 1)) ? null : { line: i + 1, col: k + 1, name: name, openLine: line, openCol: col, semi: /^\s*;/.test(lines[i].slice(k + 1)) };
      }
    return null;
  }

  function bracketHint(code) {
    var b = bracketProblem(code);
    if (!b) return "";
    var pb = parenBeforeBrace(code, b);
    if (pb) {
      var src = code.split("\n")[pb.line - 1] || "";
      return "Na linha " + pb.line + " falta um `)` " + (pb.end ? "no fim" : "antes da `{`") + ": cada `(` precisa do seu `)`.\n→ Fica assim: `" +
             (src.slice(0, pb.col - 1) + ")" + src.slice(pb.col - 1)).trim() + "`";
    }
    if (b.extra) return "Na linha " + b.line + " há um `" + b.extra + "` a mais: fecha alguma coisa que nunca foi aberta.\n→ Apaga esse `" + b.extra + "`.";
    if (b.wrong) return "Na linha " + b.line + " fechas com `" + b.wrong + "`, mas o último que abriste foi um `" + b.open +
                        "` (linha " + b.openLine + ").\n→ Escreve um `" + b.expected + "` antes do `" + b.wrong + "`.";
    var what = b.open === "{" ? "A chaveta `{`" : b.open === "(" ? "O parêntese `(`" : "O parêntese reto `[`";
    var close = ({ "{": "}", "(": ")", "[": "]" })[b.open];
    var place = closingPlace(code, b.line);
    return what + " da linha " + b.line + " nunca foi fechad" + (b.open === "{" ? "a" : "o") + ": cada `" + b.open + "` precisa de um `" +
           close + "`.\n→ Escreve um `" + close + "` " + (place.blank ? "na linha " + place.line : "antes da linha " + place.line) + ".";
  }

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
      if (n === word) return;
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
  var HEADING = /^\s*\/\*\s*-{5,}/;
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

  // ---- Syntax errors: the code doesn't even start ----
  function syntax(message, code, line) {
    var src = lineOf(code, line), own = code.split("\n")[line - 1] || "", s;

    // Words with a capital: Let, If, Function.
    if ((s = /(^|[^.\w$])(Let|LET|If|IF|Else|Function|Return)\b(?=\s)/.exec(src)))
      return "`" + s[2] + "` escreve-se com letra pequena (maiúsculas e minúsculas contam).\n→ Escreve `" + s[2].toLowerCase() + "`.";
    // let catchCoin = () {   let catchCoin function () {   let catchCoin = function {   function catchCoin {
    if ((s = /\blet\s+([A-Za-z_$][\w$]*)\s*(=?)\s*(function)?\s*(\([^()]*\))?\s*\{\s*$/.exec(src)) && (s[3] || s[4]) && !(s[2] && s[3] && s[4]))
      return (!s[2] ? "Falta o `=` antes de `function`." : !s[3] ? "Falta a palavra `function`." : "Faltam os `( )` depois de `function`.") + "\n→ Escreve `let " + s[1] + " = function () {`";
    if ((s = /^\s*function\s+([A-Za-z_$][\w$]*)\s*\{/.exec(src)))
      return "Faltam os `( )` depois do nome da função.\n→ Escreve `let " + s[1] + " = function () {`";
    // { position = "center" }
    if (/Invalid shorthand property initializer/i.test(message)) {
      var eqKey = (/[{,]\s*([A-Za-z_$][\w$]*)\s*=(?!=)/.exec(src) || /^\s*([A-Za-z_$][\w$]*)\s*=(?!=)/.exec(src) || [])[1] || "color";
      return "Dentro de `{ }` de um objeto usa-se `:` em vez de `=`.\n→ Escreve `" + eqKey + ":`";
    }
    // Game.gameOver(GAME OVER), Draw.image(img/sprites/...): a text without quotes.
    if ((s = /\b(gameOver|showMessage|text)\s*\(\s*([A-Za-zÀ-ú][^"'`(){}]*?)\s*\)/.exec(own)) && /\s/.test(s[2]))
      return "Um texto vai sempre entre aspas.\n→ Escreve `" + s[1] + "(\"" + s[2] + "\")`";
    if ((s = /\bimage\s*\(\s*([\w.\/-]+\.(?:png|jpe?g|gif))/i.exec(own)))
      return "O caminho da imagem vai entre aspas.\n→ Escreve `Draw.image(\"" + s[1] + "\")`";
    if ((s = /\bimage\s*\(\s*(?:["'](?=[^"']*$)|(?=[^"']*\.(?:png|jpe?g|gif)["']))/i.exec(own)))
      return "O caminho da imagem só tem aspas de um lado.\n→ Precisa delas no início e no fim: `\"img/sprites/pacman/2.png\"`";
    // player.!isBlinking()
    if ((s = /([A-Za-z_$][\w$]*)\s*\.\s*!\s*([A-Za-z_$][\w$]*)/.exec(src)))
      return "O `!` (não) vai antes de tudo, não no meio.\n→ Escreve `!" + s[1] + "." + s[2] + "()`";
    // enemy.speedX x 1.1
    if ((s = /([\w$.]+)\s+[xX]\s+(\d[\d.]*)/.exec(src)))
      return "Para multiplicar usa-se o `*`, não a letra `x`.\n→ Escreve `" + s[1] + " * " + s[2] + "`";
    // loop(5 function () {
    if ((s = /\bloop\s*\(\s*([\w$]+)\s+function\b/.exec(src)))
      return "Falta a vírgula entre o número e a `function`.\n→ Escreve `loop(" + s[1] + ", function () {`";
    // let coins = newList();   / a list
    if ((s = /[;{}]\s*\/(?![\/*])\s*\S/.exec(src)))
      return "Um comentário começa com duas barras.\n→ Escreve `//` em vez de `/`.";
    // Draw.square(position: "center")
    if ((s = /\bDraw\s*\.\s*([\w$]+)\s*\(([^(){}]*?,)?\s*([A-Za-z_$][\w$]*)\s*:/.exec(src)))
      return "As opções vão entre chavetas `{ }`.\n→ Escreve `Draw." + s[1] + "(" + (s[2] ? "..., " : "") + "{ " + s[3] + ": ... })`";
    // Between keys: "};" or "}" where "}," goes.
    if (/^\s*[A-Za-z_$][\w$]*\s*:\s*function\b.*\}\s*;\s*$/.test(src))
      return "Entre as teclas vai uma vírgula, não um `;`.\n→ No fim da linha " + line + ", troca o `;` por `,`";
    if (/^\s*[A-Za-z_$][\w$]*\s*:\s*function\b/.test(src) && line > 1) {
      var up = blank(code).split("\n"), q = line - 2;
      while (q > 0 && !up[q].trim()) q--;
      if (/\}\s*;\s*$/.test(up[q])) return "Entre as teclas vai uma vírgula, não um `;`.\n→ Na linha " + (q + 1) + ", troca o `;` por `,`";
    }
    var cf = callClose(code);
    if (cf && (isBracketMessage(message) || /missing \)/.test(message)))
      return "Na linha " + cf.line + " fechas a `{`, mas falta fechar o `(` do `" + cf.name + "(` da linha " + cf.openLine + ".\n→ Escreve `});` em vez de `}" + (cf.semi ? ";" : "") + "`.";

    // "{ color: "red" size: 40 }": a property without a comma before it.
    var comma = /([\w$"'`)\]}])\s+([A-Za-z_$][\w$]*)\s*:/.exec(src);
    if (comma && !isKeyword(comma[2]) && /[{,]\s*[A-Za-z_$][\w$]*\s*:/.test(src.slice(0, comma.index + 1)))
      return "Num objeto, as propriedades separam-se com vírgulas: `{ color: \"red\", size: 40 }`.\n→ Escreve uma `,` antes de `" + comma[2] + "`.";

    // "player x" instead of "player.x": two names in a row, with only a space between them.
    var two = /([A-Za-z_$][\w$]*)\s+([A-Za-z_$][\w$]*)/g, m;
    while ((m = two.exec(src))) {
      var before = src.slice(0, m.index);
      if (/[.\w$]$/.test(before)) { two.lastIndex = m.index + 1; continue; }   // middle of a name
      if (isKeyword(m[1]) || isKeyword(m[2])) { two.lastIndex = m.index + m[1].length; continue; }
      if (/\.\s*$/.test(before)) { two.lastIndex = m.index + m[1].length; continue; }
      return "Escreveste `" + m[1] + " " + m[2] + "`, com um espaço. (Se eram duas coisas diferentes, falta alguma coisa entre elas: `,` `=` `+`...)\n→ Para chegar a uma propriedade ou função de um objeto, usa um ponto sem espaços: `" +
             m[1] + "." + m[2] + "`";
    }
    // "player. x" or "player .x" works, but "player . x" is still unusual: no hint needed.

    // "let speed 4": a variable without "=".
    var let = /\b(let|const|var)\s+([A-Za-z_$][\w$]*)\s+[^=\s;,]/.exec(src);
    if (let) return "Para guardar um valor numa variável falta o `=`.\n→ Escreve `" + let[1] + " " + let[2] + " = ...`";

    // Curly quotes copied from a document.
    if (/[“”‘’]/.test(src)) return "Esta linha tem aspas curvas (“ ” ou ‘ ’), que vêm de copiar texto de outro sítio.\n→ Troca-as por aspas normais: `\"`";

    // "if (a = = b)", "x + = 1", "=>" by mistake...
    if (/=\s+=|[+\-*\/]\s+=/.test(src)) return "Há um sinal partido por um espaço (`= =` ou `+ =`).\n→ Escreve-o junto: `===` para comparar, `+=` para somar.";
    if (/\bfunction\s*\(\s*\)\s*\(/.test(src)) return "Depois de `function ()` vem um bloco com chavetas.\n→ Escreve `function () { ... }`";
    if (/\bif\s*[^(\s]/.test(src) && !/\bif\s*\(/.test(src)) {
      var cond = (/\bif\s+(.*?)\s*\{?\s*$/.exec(src) || [])[1];
      return "A pergunta do `if` vai entre parênteses.\n→ Escreve `if (" + (cond || "player.x > 100") + ") {`";
    }
    if (/\belse\s*\(/.test(src)) return "O `else` não tem pergunta.\n→ Se queres outra pergunta, usa `else if (...) { ... }`";

    var bh = bracketHint(code);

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
      return "Falta uma `,` antes de `" + key[1] + ":`: entre cada tecla (ou propriedade) vai uma vírgula.\n→ Escreve `,` no fim da linha " + (line - 1) + ", depois do `}`.";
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
      if (isFn.test(src)) return "Já há outra função chamada `" + name + "`" + again + ": cada uma precisa do seu nome.\n→ Muda o nome desta, ou apaga a que está a mais.";
      return "A variável `" + name + "` já foi criada antes com `let`" + again + ".\n→ Para mudar o valor dela, não repitas o `let`: escreve só `" + name + " = ...`";
    }
    if (/Missing initializer in const/i.test(message))
      return "Uma `const` tem de receber logo um valor: `const speed = 4;`.\n→ Se o valor só vem depois, usa `let`.";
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
  // coins.getNewPosition(): the function is of one coin, not of the whole list.
  function listHint(list, fn) {
    return "`" + list + "` é a lista toda, e `" + fn + "` é de um objeto só.\n→ Para o objeto em que o player toca: `player.getTouching(" + list + ")." + fn + "(...)`";
  }
  // The pictures of img/sprites/, to suggest the right path.
  var PICTURES = ["pacman/1.png", "pacman/2.png", "pacman/3.png", "ghosts/blinky.png", "ghosts/blue_ghost.png", "ghosts/clyde.png",
                  "ghosts/inky.png", "ghosts/pinky.png", "other/apple.png", "other/dot.png", "other/strawberry.png"];
  function closestPicture(path) {
    var parts = path.toLowerCase().split("/"), file = parts.pop().replace(/\.\w+$/, ""), folder = parts.pop() || "";
    var names = PICTURES.map(function (p) { return p.split("/")[1].replace(".png", ""); });
    var hits = PICTURES.filter(function (p, i) { return names[i] === file; });
    if (!hits.length && file.length > 2) { var near = closest(file, names); hits = PICTURES.filter(function (p, i) { return names[i] === near; }); }
    if (!hits.length && folder) hits = PICTURES.filter(function (p) { return p.split("/")[0] === folder; }).slice(0, 1);
    return hits.length ? "img/sprites/" + hits[0] : "";
  }

  // ---- Errors while running: the code started but something went wrong ----
  function running(message, code, line, win) {
    var names = namesIn(code).concat(LIBRARY);
    var m;

    // What the library itself says ("jszerojogo: loop() precisa de uma função..."): already in plain words.
    if (/jszerojogo: loop\(\) precisa/.test(message))
      return "O `loop` precisa de uma função à volta do que queres repetir.\n→ Escreve `loop(5, function () { ... });`, com o `coins.add(...)` entre as `{ }`.";
    if (/jszerojogo: add\(\) recebe/.test(message))
      return "O `add` recebe um objeto criado com `Draw`.\n→ Escreve por exemplo `coins.add(Draw.circle());`";
    if ((m = /não consegui carregar a imagem "([^"]*)"/.exec(message))) {
      var pic = closestPicture(m[1]);
      return "Não encontro a imagem `" + m[1] + "`.\n→ " + (pic ? "Querias escrever `" + pic + "`?" : "Confirma o caminho, letra a letra: começa por `img/sprites/`.");
    }

    if (/onUpdate\(\) precisa de uma função|startGame\(\) precisa de uma função/.test(message)) {
      var isRun = /onUpdate/.test(message);
      return "`Game." + (isRun ? "onUpdate" : "startGame") + "` recebe só o nome da função, sem `( )`.\n→ Escreve `Game." + (isRun ? "onUpdate(run);`" : "startGame(start);`");
    }
    if (/chama newGame\(\) antes|createGame\(\) antes/.test(message))
      return "O jogo ainda não foi criado.\n→ No início do ficheiro, escreve `Game.createGame();`";
    if ((m = /a tecla "([^"]*)" precisa de uma função/.exec(message)))
      return "A tecla `" + m[1] + "` precisa de uma função, que corre quando a carregas.\n→ Escreve `" + m[1] + ": function () { ... }`";
    // startGame() without start: nothing is created, and run finds everything empty.
    if (/Cannot read|is undefined/.test(message) && /\bstart\s*=\s*function\b/.test(blank(code)) && /\bcreateGame\b/.test(code) && !/\bstartGame\s*\(\s*\w/.test(blank(code)))
      return "A `start` nunca corre, por isso ainda não há nenhum objeto.\n→ No fim do ficheiro, escreve `Game.startGame(start);`";
    // up: player.move(0, -speed): runs at once, before start().
    if (/Cannot read|is undefined/.test(message) && (m = /^\s*(up|down|left|right|enter|space|[a-z])\s*:\s*(?!function\b)([\w$.]+\s*\(.*\))/.exec(lineOf(code, line))))
      return "A tecla `" + m[1] + "` precisa de uma função à volta: assim a linha corre logo, sem carregares em nada.\n→ Escreve `" + m[1] + ": function () { " + m[2] + "; }`";

    // "enmy is not defined", "x is not defined", "game is not defined"
    if ((m = /^(?:ReferenceError: )?([\w$]+) is not defined/.exec(message))) {
      var name = m[1];
      if (/^(true|false)$/i.test(name)) return "`" + name + "` escreve-se com letra pequena.\n→ Escreve `" + name.toLowerCase() + "`.";
      if (/^(if|let|else|function|return)$/i.test(name)) return "`" + name + "` escreve-se com letra pequena (maiúsculas e minúsculas contam).\n→ Escreve `" + name.toLowerCase() + "`.";
      if (/^(new_?lists?|lists?)$/i.test(name)) return "Uma lista cria-se com `newList()`, com L grande.\n→ Escreve `let coins = newList();`";
      // position: center, color: red: a word that should be a text.
      var words = new RegExp("([\\w$]+)\\s*(?::|=(?!=))\\s*" + name.replace(/\$/g, "\\$") + "(?![\\w$(.])").exec(lineOf(code, line));
      if (words && /^(position|color|align|name|image)$/.test(words[1]) && namesIn(code).filter(function (n) { return n === name; }).length && !new RegExp("\\blet\\s+" + name.replace(/\$/g, "\\$") + "(?![\\w$])").test(blank(code)))
        return "`" + name + "` é um texto, e os textos vão entre aspas.\n→ Escreve `" + words[1] + (words[0].indexOf(":") > 0 ? ": " : " = ") + "\"" + name + "\"`";
      var sameWord = names.filter(function (n) { return n !== name && n.toLowerCase() === name.toLowerCase(); })[0];
      if (sameWord) return "Não existe " + (new RegExp("(^|[^.\\w$])" + name.replace(/\$/g, "\\$") + "\\s*\\(").test(blank(code)) ? "nenhuma função chamada" : "nada chamado") + " `" + name + "` (maiúsculas e minúsculas contam).\n→ Querias dizer `" + sameWord + "`?";
      if (name === "score" || name === "points")
        return "`" + name + "` sozinho não existe: os pontos são de um objeto.\n→ Escreve `player.score` (para somar um ponto: `player.addScore(1)`).";
      if (OBJECT_ONLY.indexOf(name) >= 0)
        return "`" + name + "()` é uma função de um objeto.\n→ Diz de qual, com um ponto: `" +
               (name === "getNewPosition" ? "coin" : "player") + "." + name + "()`";
      // gameOver("..."), square(...), onHold(...): a function of Game, Draw or Keyboard, without its owner.
      var lib = ownerOf(name);
      if (lib) return "`" + name + "` é uma função do `" + lib + "`.\n→ Escreve `" + lib + "." + name + "(...)`.";
      var word = closest(name, ["function", "return", "false", "while", "typeof"]);
      if (word && name.length >= 5) return "Não existe `" + name + "`: é um erro de escrita.\n→ Escreve `" + word + "`.";
      if (PROPERTIES.indexOf(name) >= 0) {
        // -speedX: whose? The object already named on the line (enemy.speedX = -speedX), or else the player.
        var mine = (new RegExp("([\\w$]+)\\s*\\.\\s*" + name + "\\b").exec(lineOf(code, line)) || [])[1] || "player";
        return "`" + name + "` sozinho não existe: é uma propriedade de um objeto.\n→ Diz de quem é, com um ponto: `" + mine + "." + name + "`";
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
        return "A variável `" + name + "` já não existe: agora está tudo na lista `" + list + "`.\n→ Troca `" + name + "` por `" + list + "`: `player.isTouching(" + list + ")`";
      // touchEnemy(): called, but nobody wrote it.
      if (new RegExp("(^|[^.\\w$])" + q + "\\s*\\(").test(lineOf(code, line) || bare)) {
        var nearFn = closest(name, names);
        if (nearFn) return "Não existe nenhuma função chamada `" + name + "` (maiúsculas e minúsculas contam).\n→ Querias dizer `" + nearFn + "`?";
        return "Estás a chamar `" + name + "()`, mas ainda não escreveste essa função.\n→ Cria-a " + inSection(code, "functions", "ao lado das outras") + ": `let " + name + " = function () { ... };`";
      }
      // enemy, coin... used but never declared.
      if (/^(enemy|enemies|coin|coins|player)\d*$/i.test(name))
        return "Ainda não existe nenhuma variável `" + name + "`.\n→ Declara `let " + name + ";` " + inSection(code, "variables", "no topo, ao lado de `let player;`") + ", e cria-o no `start`: `" +
               name + " = Draw." + (/coin/i.test(name) ? "circle" : "square") + "(...)`.";
      var near = closest(name, names);
      if (near) return "Não existe nada chamado `" + name + "` (maiúsculas e minúsculas contam).\n→ Querias dizer `" + near + "`?";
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
        if (obj === "Game" && key === "isGameOver") return "`Game.isGameOver` não é uma função: é um valor, `true` ou `false`.\n→ Escreve-o sem `( )`: `if (Game.isGameOver) { ... }`";
        try { if (win && win[obj] && key in win[obj]) return "`" + what + "` existe, mas não é uma função: é um valor.\n→ Usa-o sem `( )`: `" + what + "`"; } catch (e) {}
        if (key === "add" && !ownerOf(obj) && LIBRARY.indexOf(obj) < 0)
          return "`" + obj + "` não é uma lista, por isso não tem o `add`.\n→ No topo, escreve `let " + obj + " = newList();`";
        if (listsIn(blank(code)).indexOf(obj) >= 0) return /^(length|size|count)$/i.test(key) ? "Para saber quantos há na lista, usa `count()`.\n→ Escreve `" + obj + ".count()`" : listHint(obj, key);
        if (PROPERTIES.indexOf(key) >= 0) return "`" + what + "` é uma propriedade (um valor), não uma função.\n→ Escreve-a sem `( )`: `" + what + "`";
        if (obj === "Draw" && /^draw./i.test(key) && keys.indexOf(key.slice(4).toLowerCase()) >= 0) return "`Draw` não tem a função `" + key + "`.\n→ Escreve `Draw." + key.slice(4).toLowerCase() + "(...)`";
        var near2 = closest(key, keys);
        if (near2) return "`" + obj + "` não tem a função `" + key + "`.\n→ Querias dizer `" + obj + "." + near2 + "(...)`?";
        return "`" + obj + "` não tem nenhuma função chamada `" + key + "`.\n→ Confirma o nome na documentação (maiúsculas contam).";
      }
      if (/\.score\.add$/.test(what)) return "`" + what.replace(/\.add$/, "") + "` é só um número.\n→ Para somar um ponto, escreve `" + what.replace(/\.score\.add$/, "") + ".addScore(1);`";
      if (/isTouching\(/.test(what)) return "`isTouching` só responde `true` ou `false`: não dá o objeto.\n→ Para o objeto em que o player toca, escreve `" + what.replace("isTouching", "getTouching").replace("(...)", "(coins)") + "(...)`";
      if (listsIn(blank(code)).indexOf(what) >= 0) return "`" + what + "` é uma lista, não uma função.\n→ Para juntar um objeto, falta o `.add`: `" + what + ".add(Draw...);`";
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
        return "`getTouching` não encontrou nada em que o player toque, e deu `null`.\n→ Põe esta linha dentro do `if` que pergunta primeiro: `if (player.isTouching(coins)) { ... }`";
      var owner = prop ? (new RegExp("([\\w$.]+)\\s*\\.\\s*" + prop.replace(/\$/g, "\\$") + "\\b").exec(src) || [])[1] : "";
      var who = owner ? "`" + owner + "`" : "A variável antes do ponto";
      if (prop === "add" && /^[\w$]+$/.test(owner))
        return who + " ainda está vazia: falta criar a lista.\n→ No topo, escreve `let " + owner + " = newList();`";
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
      // The line is outside every function: it runs as soon as the game opens, before start().
      var before = blank(code).split("\n").slice(0, Math.max(0, line - 1)).join("\n");
      var outside = line && (before.match(/\{/g) || []).length === (before.match(/\}/g) || []).length;
      var runName = /\bgame\s*\.\s*run\s*=/.test(code) ? "game.run" : "run()";
      if (outside && owner) {
        var rule = ruleFor(src);
        return "Esta linha está fora das funções: corre uma vez, logo ao abrir o jogo, quando " + who + " ainda está vazia (o `" +
               (/\bgame\s*\.\s*start\s*=/.test(code) ? "game.start" : "start()") + "` ainda não correu).\n→ " +
               (rule ? "Põe-na dentro de uma função `" + rule.fn + "`, e chama-a no `" + runName + "`."
                     : "Põe-na dentro de uma função, e chama-a no `" + runName + "`.");
      }
      return who + " ainda está vazia (`undefined`): ainda não tem um objeto lá dentro.\n→ Dá-lhe um objeto no `start`: `" +
             (owner || "player") + " = Draw." + (/coin/i.test(owner) ? "circle" : "square") + "(...)`. (Ou isto corre antes do `start`?)";
    }

    if ((m = /Cannot access '([^']+)' before initialization/.exec(message)))
      return "Estás a usar `" + m[1] + "` antes da linha que a cria com `let`.\n→ Põe o `let " + m[1] + "` mais acima no código.";
    if (/Assignment to constant variable/.test(message))
      return "Esta variável foi criada com `const`, que não deixa mudar o valor.\n→ Cria-a com `let` em vez de `const`.";
    if (/Maximum call stack/.test(message))
      return "Uma função está a chamar-se a si própria sem parar.\n→ Confirma que dentro da função não está o nome dela com `( )`.";
    if (/Invalid left-hand side in assignment/.test(message))
      return "Do lado esquerdo do `=` tem de estar uma variável ou propriedade (`player.x = 10`).\n→ Para comparar, usa `===`.";
    return "";
  }

  function explain(message, options) {
    options = options || {};
    message = String(message || "").replace(/^Uncaught /, "");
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
    return /missing \) after argument list|expected '\)'|Unexpected end of input|end of script|missing \} |Unexpected token '?[)}\]]'?|unexpected token: '?[)}\]]|Unexpected token/i.test(message);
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
      var src = lineOf(code, line);
      var spot = isSyntax && line ? spotIn(src) : null;
      if (isSyntax && !spot && isBracketMessage(message)) {
        var b = bracketProblem(code), cf = callClose(code);
        if (cf) return { fix: { line: cf.line, ghost: ")", ghostCol: cf.col + 1 }, open: { line: cf.openLine, col: cf.openCol } };
        var pb = parenBeforeBrace(code, b);
        if (pb) return { fix: { line: pb.line, ghost: ")", ghostCol: pb.col }, open: { line: b.wrong ? b.openLine : b.line, col: b.wrong ? b.openCol : b.col } };
        if (b && b.extra) return { fix: { line: b.line, col: b.col, endCol: b.col + 1 }, open: null };
        if (b && b.wrong) return { fix: { line: b.line, col: b.col, endCol: b.col + 1 }, open: { line: b.openLine, col: b.openCol } };
        if (b && b.open) {
          var place = closingPlace(code, b.line);
          var close = ({ "{": "}", "(": ")", "[": "]" })[b.open];
          return {
            fix: { line: place.line, ghost: (place.blank ? new Array(place.indent + 1).join(" ") : "") + close, ghostBefore: !place.blank },
            open: { line: b.line, col: b.col }
          };
        }
      }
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

  /*  Things to look at while typing (not errors: the code may run), underlined in yellow:
        - spaces around the dot ("player .x", "player. x")
        - a function declared but never called (catchCoin, without catchCoin() in run)
        - an empty function or if; a variable never used, or never given a value
        - Draw.circle(...) not kept in a variable; "coin, getNewPosition()" (a comma for a dot)
        - getNewPosition() without its object; a misspelt function (isTouchig) or word (funcion)
        - code outside the functions that uses an object only created inside start()
        - a line with only a name ("coin"), which does nothing
      -> [{ line, col, endCol, message, tip, breaks? }]: message for the console, tip a friendlier version (the editor's 💡 panel);
         breaks: this one stops the game (see problems(), below) */
  function lint(code) {
    var text = blank(code), out = [];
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
    function add(index, length, message, tip, anchor, breaks) {
      var p = place(index), key = p.line + ":" + message;
      if (flagged[key]) return;
      flagged[key] = true;
      out.push({ line: p.line, col: p.col, endCol: p.col + Math.max(1, length), message: message,
                 tip: (tip || message).replace(/\{line\}/g, p.line), doc: docOf(anchor), breaks: breaks || null });
    }
    // The step that creates a function of the game rules, from its name (catchCoin, bounceEnemy...).
    function stepOf(name) {
      if (/coin|moeda/i.test(name)) return "catchCoin";
      if (/bounce|wall|parede/i.test(name)) return "bounceEnemy";
      if (/enemy|inimigo/i.test(name)) return "touchEnemy";
      return "regras";
    }
    // What a function is for, from its name: to finish "Escreve catchCoin(); dentro do run() para o jogo ..."
    function purpose(name) {
      if (/coin|moeda/i.test(name)) return "verificar constantemente se o player tocou em alguma moeda!";
      if (/bounce|wall|parede/i.test(name)) return "verificar constantemente se o inimigo bateu na parede!";
      if (/enemy|inimigo/i.test(name)) return "verificar constantemente se o player tocou no inimigo!";
      if (/screen|ecra/i.test(name)) return "verificar constantemente se o player está dentro do ecrã!";
      if (/move|mexe/i.test(name)) return "mexer sempre que for preciso!";
      return "a correr 60 vezes por segundo!";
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
          "Na linha {line} há espaços à volta do ponto.\nEscreve tudo junto: `" + m[1] + "." + m[4] + "`.", "objetos-js");
    }

    // What the code declares: let name = ..., with or without a value, and if it is a function.
    var decls = [], declared = {};
    re = new RegExp("\\b(?:let|const|var)\\s+(" + NAME + ")\\s*(=\\s*(function\\b|\\([^)]*\\)\\s*=>)?)?", "g");
    while ((m = re.exec(text))) {
      var at = m.index + m[0].indexOf(m[1], 3);
      var after = m[2] && !m[3] ? /^\s*([A-Za-z]+)/.exec(text.slice(m.index + m[0].length)) : null;
      var typoFn = !!(after && after[1] !== "function" && closest(after[1], ["function"]));   // let catchCoin = funcion() {...}
      decls.push({ name: m[1], at: at, value: !!m[2], fn: !!m[3], typoFn: typoFn, depth: depth[m.index], end: m.index + m[0].length });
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

    // A Draw.circle(...) that is not kept, with a variable waiting for it: one tip for both (below), not "never gets a value".
    var unkept = /(^|[;{}\n])[ \t]*Draw\s*\.\s*[A-Za-z_$][\w$]*\s*\(/.test(text);
    var waiting = null;
    decls.forEach(function (v) {
      if (!waiting && !v.fn && !v.value && count(new RegExp("(^|[^.\\w$])" + v.name.replace(/\$/g, "\\$") + "\\s*=(?!=)", "g")) === 0) waiting = v.name;
    });
    decls.forEach(function (v) {
      if (v.typoFn) return;   // "funcion" already says what is wrong
      var uses = count(new RegExp("(^|[^.\\w$])" + v.name.replace(/\$/g, "\\$") + "\\b(?!\\s*:)", "g")) - 1;
      var assigned = count(new RegExp("(^|[^.\\w$])" + v.name.replace(/\$/g, "\\$") + "\\s*=(?!=)", "g")) > 0;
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
                "A função `" + v.name + "` (linha {line}) está dentro de outra função.\nDeclara-a fora, ao lado das outras.", "funcoes");
          var msg = "Declaraste `" + v.name + "`, mas nunca a chamas: assim não corre.";
          var tip = "Declaraste a função `" + v.name + "` na linha {line}, mas nunca a chamas: assim não corre.";
          msg += runName ? " Para correr sempre, escreve `" + v.name + "();` dentro do `" + runName + "`." : " Chama-a com `" + v.name + "();`.";
          tip += runName ? "\nEscreve `" + v.name + "();` dentro do `" + runName + "` para o jogo " + purpose(v.name) : "\nChama-a com `" + v.name + "();`.";
          add(v.at, v.name.length, msg, tip, stepOf(v.name));
        }
        if (empty) add(v.at, v.name.length, "A função `" + v.name + "` ainda está vazia: escreve entre `{ }` o que ela faz.",
                       "A função `" + v.name + "` (linha {line}) ainda está vazia.\nEscreve dentro de `{ }` o que ela deve fazer.", stepOf(v.name));
        return;
      }
      if (uses <= 0 && v.depth > 1 && /^\s*Draw\s*\./.test(text.slice(v.end)) && listsIn(text).length) {
        var into = listsIn(text)[0];
        add(v.at, v.name.length, "`" + v.name + "` é criado, mas não entra na lista: a seguir, escreve `" + into + ".add(" + v.name + ");`.",
            "Na linha {line} crias `" + v.name + "`, mas não o juntas à lista.\nA seguir, escreve `" + into + ".add(" + v.name + ");`.", "list");
      } else if (uses <= 0) {
        add(v.at, v.name.length, "Criaste `" + v.name + "`, mas nunca a usas." +
            (/speed/i.test(v.name) ? " Usa-a em vez do número: `player.move(" + v.name + ", 0)`." : ""),
            "Criaste a variável `" + v.name + "` na linha {line}, mas nunca a usas!" +
            (/score|point|ponto/i.test(v.name) ? "\nO objeto `player` já tem um score: podes usar a função `player.addScore(1)` para adicionar um ponto." :
             /speed/i.test(v.name) ? "\nUsa-a em vez do número, por exemplo `player.move(" + v.name + ", 0)`: assim mudas a velocidade num sítio só." :
             /live|vida/i.test(v.name) ? "\nO objeto `player` já pode ter vidas: `player.lives = 3;` e `player.loseLife();`." : ""),
            /score|point|ponto/i.test(v.name) ? "points" : /speed/i.test(v.name) ? "speed" : /live|vida/i.test(v.name) ? "lives" : "variaveis");
      } else if (!v.value && !assigned && new RegExp("\\b" + v.name.replace(/\$/g, "\\$") + "\\s*\\.\\s*add\\s*\\(").test(text)) {
        add(v.at, v.name.length, "`" + v.name + "` ainda não é uma lista: escreve `let " + v.name + " = newList();`.",
            "Na linha {line}, `" + v.name + "` ainda está vazia.\nPara lhe juntares coisas com `add`, tem de ser uma lista: `let " + v.name + " = newList();`.", "list");
      } else if (!v.value && !assigned && listsIn(text).indexOf(v.name + "s") >= 0) {
        add(v.at, v.name.length, "Já não precisas de `" + v.name + "`: agora usas a lista `" + v.name + "s`.",
            "A variável `" + v.name + "` (linha {line}) é a antiga: agora está tudo na lista `" + v.name + "s`.\nApaga o `let " + v.name + ";` e, nas funções, troca `" + v.name + "` por `" + v.name + "s`.", "list");
      } else if (!v.value && !assigned && !(unkept && v.name === waiting) && !/^\s*function\b/.test(text.slice(v.end))) {
        add(v.at, v.name.length, "`" + v.name + "` nunca recebe um valor: falta `" + v.name + " = ...`, por exemplo `" +
            v.name + " = Draw.circle();` no `" + startName + "`.",
            "A variável `" + v.name + "` (linha {line}) está sempre vazia: nunca lhe dás um valor.\nNo `" + startName + "`, escreve por exemplo `" +
            v.name + " = Draw.circle();`.", /coin/i.test(v.name) ? "coin" : /enem/i.test(v.name) ? "enemy" : "variaveis");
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
          "(...)` para lhe poderes mexer depois!", /coin/i.test(holder) ? "coin" : /enem/i.test(holder) ? "enemy" : "variaveis");
    }

    // "coin, getNewPosition()": a comma where the dot goes.
    var commaAt = {};
    re = new RegExp("(^|[;{}\\n])([ \\t]*)(" + NAME + ")\\s*,\\s*(" + NAME + ")\\s*\\(", "g");
    while ((m = re.exec(text))) {
      if (METHODS.indexOf(m[4]) < 0) continue;
      commaAt[place(m.index + m[1].length + m[2].length).line] = true;
      add(m.index + m[1].length + m[2].length, m[0].length - m[1].length - m[2].length,
          "Aqui há uma vírgula: para usar a função do `" + m[3] + "`, é com um ponto: `" + m[3] + "." + m[4] + "()`.",
          "Na linha {line} há uma vírgula onde devia estar um ponto.\nPara usar a função do `" + m[3] + "`, escreve `" + m[3] + "." + m[4] + "()`.", "objeto-funcoes");
    }

    // getNewPosition() without an object before it.
    re = new RegExp("(^|[^.\\w$\\s])(\\s*)(" + OBJECT_ONLY.join("|") + ")\\s*\\(", "g");
    while ((m = re.exec(text))) {
      if (declared[m[3]] || /function\s*$/.test(text.slice(0, m.index + m[1].length))) continue;
      if (commaAt[place(m.index + m[1].length).line]) continue;   // already: "a comma where the dot goes"
      var who = m[3] === "getNewPosition" ? "coin" : "player";
      add(m.index + m[1].length + m[2].length, m[3].length, "`" + m[3] + "()` é uma função de um objeto: diz de qual, com um ponto, como em `" +
          who + "." + m[3] + "()`.",
          "Na linha {line}, `" + m[3] + "()` precisa de saber de que objeto é.\nEscreve o objeto antes, com um ponto: `" + who + "." + m[3] + "()`.", "objeto-funcoes");
    }

    // player.isTouchig(coin): a function name with a typo.
    re = new RegExp("(" + NAME + ")\\s*\\.\\s*(" + NAME + ")\\s*\\(", "g");
    while ((m = re.exec(text))) {
      if (["Game", "Draw", "Keyboard", "console", "Math", "score", "JSON", "Object", "Array", "document", "window", "game"].indexOf(m[1]) >= 0) continue;
      if (METHODS.indexOf(m[2]) >= 0 || ownMethods[m[2]]) continue;
      var near = closest(m[2], METHODS);
      if (near) add(m.index + m[0].indexOf(m[2], m[1].length), m[2].length, "Não existe `" + m[2] + "`: querias dizer `" + near + "`?",
                    "Na linha {line} escreveste `" + m[2] + "`, mas essa função não existe.\nQuerias escrever `" + near + "`?", "ref-objects");
    }

    // funcion, retrun...: a word of JavaScript with a typo.
    re = new RegExp("(^|[^.\\w$])(" + NAME + ")", "g");
    while ((m = re.exec(text))) {
      var w = m[2];
      if (w.length < 5 || isKeyword(w) || declared[w] || GLOBALS.indexOf(w) >= 0) continue;
      if (/^\s*:/.test(text.slice(m.index + m[0].length))) continue;   // a name in an object: { left: ... }
      var kw = closest(w, ["function", "return", "false", "while", "typeof"]);
      if (kw && w.toLowerCase() !== kw) add(m.index + m[1].length, w.length, "Não existe `" + w + "`: querias dizer `" + kw + "`?",
                                            "Na linha {line} escreveste `" + w + "`.\nQuerias escrever `" + kw + "`?", "funcoes");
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
        add(lineStarts[ln - 1] + first, lineText.trim().length, "Este código está fora das funções: corre uma vez, logo ao abrir o jogo, antes de o `" +
            startName + "` criar o `" + v.name + "`. Põe-no dentro de uma função" + (runName ? ", chamada no `" + runName + "`." : "."),
            "A linha {line} está fora das funções: corre logo ao abrir o jogo, antes de o `" + startName + "` criar o `" + v.name + "`.\n" +
            "Põe-na dentro de uma função" + (runName ? " e chama essa função no `" + runName + "`." : "."), (ruleFor(lineText) || { anchor: "regras" }).anchor);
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
      add(m.index, 2, "Este `if` está vazio: escreve entre `{ }` o que acontece quando a pergunta dá `true`." +
                 (lost ? " A linha `" + lost + "` ficou depois do `}`: põe-na lá dentro." : ""),
                 "O `if` da linha {line} está vazio.\n" + (lost ? "A linha `" + lost + "` ficou depois do `}`, por isso corre sempre. Põe-na entre as `{ }`." :
                 "Escreve dentro de `{ }` o código que deve correr apenas quando a pergunta dá `true`."), "if");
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
            "Na linha {line}, `" + only[1] + "` sozinha não corre.\nPara chamar a função, escreve `" + only[1] + "();`.", "funcoes");
        return;
      }
      add(lineStarts[k] + t.search(/\S/), only[1].length, "Esta linha só tem `" + only[1] + "`: sozinha não faz nada.",
          "A linha {line} só tem `" + only[1] + "`: sozinha não faz nada." +
          (/coin|moeda/i.test(only[1]) ? "\nQuerias usar uma função dela, com um ponto? Por exemplo `" + only[1] + ".getNewPosition();`." : ""),
          declared[only[1]] ? "objeto-funcoes" : "variaveis");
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
      if (whose && whose[1] !== obj)
        add(m.index, m[0].length, "Perguntas ao `" + obj + "`, mas com a coordenada do `" + whose[1] + "`: escreve `" + whose[1] + "." + fn + "(...)`.",
            "Na linha {line}, a pergunta é ao `" + obj + "`, mas a coordenada é do `" + whose[1] + "`.\nUsa o mesmo dos dois lados: `" + whose[1] + "." + fn + "(" + arg + ")`.", m[2] === "isOnWall" ? "bounce" : "walls");
      if (new RegExp("\\." + other + "\\b").test(arg) && !new RegExp("\\." + ax + "\\b").test(arg)) {
        add(m.index, m[0].length, "`" + fn + "` verifica a coordenada `" + ax + "`, mas aqui vai uma `" + other + "`: usa `" + m[2] + other.toUpperCase() +
            "` para o `" + other + "`, ou dá-lhe o `" + obj + "." + ax + "`.",
            "Na linha {line}, o `" + fn + "` recebe uma coordenada `" + other + "`, mas só verifica o `" + ax + "`.\nPara o `" + other + "` usa `" + m[2] + other.toUpperCase() + "(...)`.",
            m[2] === "isOnWall" ? "bounce" : "walls");
      } else if (!/\.\s*[xy]\b/.test(arg) && /^[\w$]+$/.test(arg)) {
        add(m.index, m[0].length, "`" + fn + "` precisa da nova coordenada, não só da velocidade: escreve `" + obj + "." + fn + "(" + obj + "." + ax + " + " + arg + ")`.",
            "Na linha {line}, o `" + fn + "` só recebe `" + arg + "`.\nDá-lhe o sítio para onde vai: `" + obj + "." + ax + " + " + arg + "`.", m[2] === "isOnWall" ? "bounce" : "walls-coord");
      }
      // staysOnScreen to bounce: the speed flips while it is INSIDE the screen, so it shakes on the spot.
      var after = text.slice(closeP + 1), body = /^\s*\)\s*\{([^}]*)\}/.exec(after);
      if (m[2] === "staysOnScreen" && body && new RegExp("speed" + m[3] + "\\s*=\\s*-").test(body[1]))
        add(m.index, m[0].length, "Para ressaltar, usa `" + obj + ".isOnWall" + m[3] + "(...)`: o `staysOnScreen" + m[3] + "` dá `true` enquanto está dentro do ecrã, e o " + obj + " fica a tremer.",
            "Na linha {line}, para ressaltar nas paredes, a pergunta é `" + obj + ".isOnWall" + m[3] + "(...)`.\nO `staysOnScreen" + m[3] + "` é para o player não sair do ecrã.", "bounce");
    }

    // if (...);   the ; ends the if: the block below always runs.
    re = /\bif\s*\(/g;
    while ((m = re.exec(text))) {
      var pc = matchClose(text.indexOf("(", m.index), "(", ")");
      if (pc > 0 && /^\s*;/.test(text.slice(pc + 1)))
        add(m.index, pc + 2 - m.index, "Tira o `;` depois do `if (...)`: com ele, o `if` acaba ali e o bloco `{ }` corre sempre.",
            "Na linha {line} há um `;` logo a seguir ao `if (...)`.\nTira-o: assim o `if` acaba ali, e o que está entre `{ }` corre sempre.", "if");
    }

    // let enemy = ... inside a function, when enemy is already declared on top: another enemy, only in there.
    var onTop = {};
    decls.forEach(function (v) { if (v.depth === 0) onTop[v.name] = true; });
    decls.forEach(function (v) {
      if (v.depth > 0 && !v.fn && v.value && onTop[v.name])
        add(v.at, v.name.length, "Tira o `let`: `let " + v.name + "` aqui cria outra `" + v.name + "`, que só existe dentro desta função. A do topo fica vazia.",
            "Na linha {line}, o `let` cria outra `" + v.name + "`, só dentro desta função: a do topo continua vazia.\nTira o `let` e escreve só `" + v.name + " = ...`.", "variaveis-mudar");
    });

    // enemy.speedx = 3: a property with a typo makes a new one, and nothing happens.
    re = new RegExp("(" + NAME + ")\\s*\\.\\s*(" + NAME + ")\\s*=(?![=>])", "g");
    while ((m = re.exec(text))) {
      if (LIBRARY.indexOf(m[1]) >= 0 || PROPERTIES.indexOf(m[2]) >= 0 || ownMethods[m[2]] || METHODS.indexOf(m[2]) >= 0) continue;
      var nearP = closest(m[2], PROPERTIES);
      if (nearP && nearP.length > 2)
        add(m.index + m[0].indexOf(m[2], m[1].length), m[2].length, "Não existe `" + m[2] + "`: querias dizer `" + nearP + "`? (maiúsculas contam)",
            "Na linha {line} escreveste `" + m[1] + "." + m[2] + "`: assim crias uma coisa nova, e nada acontece.\nQuerias escrever `" + m[1] + "." + nearP + "`?", "ref-objects");
    }

    // enemy.speedX = enemy.speedX * 1.1 outside an if, in a function that runs all the time: it speeds up without stopping.
    re = new RegExp("(" + NAME + ")\\s*\\.\\s*(speedX|speedY|speed)\\s*=\\s*\\1\\s*\\.\\s*\\2\\s*[*+]", "g");
    while ((m = re.exec(text))) {
      var bk = blockOf(m.index);
      if (bk.kind === "function" && bk.name && bk.name !== "start" && !/^(left|right|up|down|enter|space)$/.test(bk.name))
        add(m.index, m[0].length, "Esta linha corre sempre que a `" + bk.name + "` corre: o " + m[1] + " acelera sem parar. Põe-na dentro do `if`, para só acontecer quando apanhas uma moeda.",
            "A linha {line} não está dentro de nenhum `if`: corre 60 vezes por segundo, e o " + m[1] + " acelera sem parar.\nPõe-na dentro do `if (player.isTouching(coin)) { }`.", "faster");
    }

    // enemy.speedX * 1.1;   player.x + speed;   a sum that is not kept anywhere.
    lines.forEach(function (t, k) {
      var sum = new RegExp("^\\s*(" + NAME + "(?:\\s*\\.\\s*" + NAME + ")*)\\s*([-+*/])\\s*([^=;]+?)\\s*;?\\s*$").exec(t);
      if (!sum || /[=(]/.test(t) || isKeyword(sum[1].split(".")[0])) return;
      var prevT = k > 0 ? lines.slice(0, k).join("\n").replace(/\s+$/, "") : "";
      if (/[-+*\/%=<>!&|?:,.(\[]$/.test(prevT)) return;
      var target = sum[1].replace(/\s+/g, "");
      add(lineStarts[k] + t.search(/\S/), t.trim().length, "Esta conta não fica guardada em lado nenhum: escreve `" + target + " = " + t.trim().replace(/;$/, "") + ";`.",
          "A linha {line} faz uma conta, mas não guarda o resultado: assim nada muda.\nEscreve `" + target + " = " + t.trim().replace(/;$/, "") + ";`.", "walls-coord");
    });

    // Game.gameover(), Game.GameOver(): a function of Game with a typo.
    re = new RegExp("\\b(Game|Draw|Keyboard)\\s*\\.\\s*(" + NAME + ")\\s*\\(", "g");
    while ((m = re.exec(text))) {
      if (OWNED[m[1]].indexOf(m[2]) >= 0) continue;
      var nearG = closest(m[2], OWNED[m[1]]);
      if (nearG) add(m.index, m[0].length - 1, "Não existe `" + m[1] + "." + m[2] + "`: querias dizer `" + m[1] + "." + nearG + "`? (maiúsculas contam)",
                     "Na linha {line} escreveste `" + m[1] + "." + m[2] + "`.\nQuerias escrever `" + m[1] + "." + nearG + "`?",
                     nearG === "gameOver" ? "gameover" : { Game: "ref-game", Draw: "ref-draw", Keyboard: "ref-keyboard" }[m[1]]);
    }
    // Game.isGameOver(): a value, without ( ).
    re = /\bGame\s*\.\s*isGameOver\s*\(/g;
    while ((m = re.exec(text)))
      add(m.index, m[0].length, "`Game.isGameOver` é um valor (`true` ou `false`), não uma função: escreve-o sem `( )`.",
          "Na linha {line}, `Game.isGameOver` leva `( )`, mas é um valor.\nEscreve `if (Game.isGameOver) { ... }`.", "restart");

    // let coin = Draw.circle() on top, with Game.restart(): the restart clears everything and runs start() again, and the coin is gone.
    if (/\bGame\s*\.\s*restart\s*\(/.test(text))
      decls.forEach(function (v) {
        if (v.depth === 0 && v.value && /^\s*Draw\s*\./.test(text.slice(v.end)))
          add(v.at, v.name.length, "Cria `" + v.name + "` dentro do `" + startName + "`: o `Game.restart()` apaga tudo e só volta a criar o que está no `" + startName + "`.",
              "O `" + v.name + "` (linha {line}) é criado fora do `" + startName + "`: depois do `Game.restart()` desaparece.\nNo topo deixa só `let " + v.name + ";`, e no `" + startName + "` escreve `" + v.name + " = Draw...`.", "restart");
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
            "Na linha {line} falta o `let`, para declarar a função.\nEscreve `let " + m[3] + " = function () {`.", "funcoes");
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
          "O `" + m[3] + "` (linha {line}) é criado fora do `" + startName + "`.\nQuando o jogo recomeça, só corre o `" + startName + "`: o `" + m[3] + "` desaparece. Põe lá dentro esta linha e as da velocidade dele.", "restart");
    }
    if (noLet.length) {
      var lets = noLet.map(function (n) { return "`let " + n + ";`"; }).join(", ");
      add(noLetAt, noLet[0].length, "Falta declarar no topo: " + lets + ".",
          "Estás a usar " + (noLet.length > 1 ? "variáveis que nunca declaraste" : "uma variável que nunca declaraste") + " (a primeira na linha {line}).\nNo topo, ao lado de `let player;`, escreve " + lets + ".", "variaveis-topo");
    }

    // Game.gameOver() outside every function: the game opens already over.
    re = /\bGame\s*\.\s*gameOver\s*\(/g;
    while ((m = re.exec(text)))
      if (depth[m.index] === 0)
        add(m.index, m[0].length - 1, "Este `Game.gameOver` está fora das funções: o jogo abre já em GAME OVER. Apaga-o, ou põe-no dentro do `if` da `touchEnemy`.",
            "O `Game.gameOver` da linha {line} está fora das funções: corre logo ao abrir, e o jogo começa já em GAME OVER.\nApaga-o, ou põe-no dentro do `if` da `touchEnemy`.", "gameover");

    // The same key twice: in two Keyboard.onHold (both run: double speed), or in the same one (only the last counts).
    var keysSeen = {};
    re = /\bKeyboard\s*\.\s*(onHold|onDown|onKeyDown|onUp|onKeyUp)\s*\(\s*\{/g;
    while ((m = re.exec(text))) {
      var objOpen = m.index + m[0].length - 1, objClose = matchClose(objOpen, "{", "}");
      if (objClose < 0) continue;
      var kind = m[1].replace("Key", ""), mine = {}, again = [], firstLine = 0, k2;
      var keyRe = /([A-Za-z_$][\w$]*)\s*:/g;
      keyRe.lastIndex = objOpen;
      while ((k2 = keyRe.exec(text)) && k2.index < objClose) {
        if (depth[k2.index] !== depth[objOpen] + 1) continue;
        var key = k2[1].toLowerCase();
        if (mine[key])
          add(k2.index, k2[1].length, "A tecla `" + k2[1] + "` está duas vezes: só a última conta. Junta tudo numa só.",
              "A tecla `" + k2[1] + "` está duas vezes no mesmo `Keyboard." + m[1] + "`: só conta a última (linha {line}).\nJunta tudo numa só.", "ref-keyboard");
        else if (keysSeen[kind + key]) { again.push("`" + k2[1] + "`"); firstLine = firstLine || keysSeen[kind + key]; }
        mine[key] = place(k2.index).line;
      }
      for (var mk in mine) if (!keysSeen[kind + mk]) keysSeen[kind + mk] = mine[mk];
      if (again.length)
        add(m.index, m[0].length, (again.length > 1 ? "As teclas " : "A tecla ") + again.join(", ") + " já " + (again.length > 1 ? "estão" : "está") + " noutro `Keyboard." + m[1] + "` (linha " + firstLine +
            "): correm os dois, e o player anda ao dobro da velocidade. Fica só com um.",
            "Tens dois `Keyboard." + m[1] + "` com " + (again.length > 1 ? "as mesmas teclas" : "a mesma tecla") + ": linhas " + firstLine + " e {line}.\nCorrem os dois, por isso o player anda ao dobro da velocidade. Apaga um deles.", "ref-keyboard");
    }

    // let speed = 5; on top, then speed = 0 during the game: Game.restart() only runs start(), so it stays at 0.
    if (restarts && startAt) decls.forEach(function (v) {
      if (v.depth !== 0 || v.fn || !v.value) return;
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
            "A variável `" + v.name + "` muda na linha {line}, e quando o jogo recomeça fica assim.\nO `Game.restart()` só corre o `" + startName + "`: escreve lá dentro `" + v.name + " = " + first[1] + ";`.", "restart");
    });

    // if (...) [ ... ]   and what it looks like halfway through the fix:  {[ ... ]   { ... ]   {[ ... }
    wrongBlocks(text).forEach(function (w) {
      var first = w.edits[0].char;
      add(w.at, w.length, "No bloco " + w.of + " vai uma chaveta, não um parêntese " + (/[()]/.test(first) ? "curvo" : "reto") + " `" + first + "`: escreve `{ ... }`.",
          "Na linha {line}, há um `" + first + "` no bloco " + w.of + ".\nO código do bloco vai entre chavetas: `{ ... }`.", "if",
          { key: w.key, of: w.of, edits: w.edits.map(function (e) { var p = place(e.at); return { line: p.line, col: p.col, char: e.char, to: e.to }; }) });
    });

    // if (player.lives = 0)   and   if (!player.isBlinking)
    re = /\bif\s*\(/g;
    while ((m = re.exec(text))) {
      var cOpen = m.index + m[0].length - 1, cClose = matchClose(cOpen, "(", ")");
      if (cClose < 0) continue;
      var cond = text.slice(cOpen + 1, cClose), eq = /[^=!<>+\-*\/]=(?![=>])/.exec(cond);
      if (eq)
        add(cOpen + 1, cond.length, "Um `=` sozinho muda o valor, não pergunta: para comparar, escreve `===`.",
            "Na linha {line}, o `if` tem um `=` sozinho: assim muda o valor, em vez de perguntar.\nPara perguntar se é igual, escreve `===`: `" + cond.replace(/([^=!<>])=(?!=)/, "$1===").trim() + "`.", /lives/.test(cond) ? "no-lives" : "if");
      var noCall = new RegExp("(" + NAME + ")\\s*\\.\\s*(isBlinking|isTouching|isNear|staysOnScreen[XY]?|isOnWall[XY])\\b(?!\\s*\\()").exec(cond);
      if (noCall)
        add(cOpen + 1 + noCall.index, noCall[0].length, "Faltam os `( )`: `" + noCall[2] + "` é uma função. Sem eles, a pergunta nunca é feita.",
            "Na linha {line}, faltam os `( )` depois de `" + noCall[2] + "`.\nSem eles, a pergunta nunca é feita: escreve `" + noCall[1] + "." + noCall[2] + "(" + (noCall[2] === "isBlinking" ? "" : "...") + ")`.",
            noCall[2] === "isBlinking" ? "blink" : "if");
    }

    // enemy2.speedX = enemy.speedX * 1.1: it copies the speed (and the direction) of the other one.
    var copies = {};
    re = new RegExp("(" + NAME + ")\\s*\\.\\s*(speed[XY])\\s*=\\s*(" + NAME + ")\\s*\\.\\s*\\2\\s*[*+]", "g");
    while ((m = re.exec(text))) {
      if (m[1] === m[3] || copies[m[1]]) continue;
      copies[m[1]] = true;
      add(m.index, m[0].length, "O `" + m[1] + "` fica com a velocidade e a direção do `" + m[3] + "`. Para acelerar a dele: `" + m[1] + "." + m[2] + " = " + m[1] + "." + m[2] + " * ...`.",
          "Na linha {line}, o `" + m[1] + "` copia a velocidade do `" + m[3] + "`: pode mudar de direção de repente.\nPara acelerar a dele, escreve `" + m[1] + "." + m[2] + "` dos dois lados do `=`.", "faster");
    }

    // ---- Session 3: the list of coins and the lives ----
    listsIn(text).forEach(function (l) {
      var on = new RegExp("(^|[^.\\w$])" + l.replace(/\$/g, "\\$") + "\\s*\\.\\s*(" + NAME + ")\\s*\\(", "g"), o;
      while ((o = on.exec(text)))
        if (OBJECT_ONLY.indexOf(o[2]) >= 0)
          add(o.index + o[1].length, o[0].length - o[1].length - 1, "`" + l + "` é a lista toda: para a moeda em que o player toca, escreve `player.getTouching(" + l + ")." + o[2] + "(...)`.",
              "Na linha {line}, `" + l + "` é a lista toda, e `" + o[2] + "` é de um objeto só.\nEscreve `player.getTouching(" + l + ")." + o[2] + "(...)`: o objeto da lista em que o player está a tocar.", "touch-list");
    });
    var lose = /\bloseLife\s*\(/.exec(text);
    if (lose) {
      if (!/\.\s*lives\s*=(?!=)/.test(text))
        add(lose.index, 8, "O player perde vidas, mas nunca lhe deste nenhuma: no `" + startName + "`, escreve `player.lives = 3;`.",
            "Na linha {line} o player perde uma vida, mas começa com 0.\nNo `" + startName + "`, a seguir a criares o player, escreve `player.lives = 3;`.", "lives");
      // Fine without blinking if the enemy (or the player) jumps somewhere else.
      var lb = blockOf(lose.index).open, near3 = lb >= 0 ? text.slice(lb, matchClose(lb, "{", "}")) : "";
      var away = /getNewPosition|setPosition|\.\s*[xy]\s*=|\.\s*remove\s*\(/.test(near3);
      if (!away && !/\bisBlinking\b/.test(text))
        add(lose.index, 8, "O jogo pergunta 60 vezes por segundo: assim perdes as vidas todas de uma vez. Só tira a vida se `!player.isBlinking()`.",
            "A linha {line} corre 60 vezes por segundo enquanto o inimigo toca no player: perdes as vidas todas de uma vez.\nPõe à volta `if (!player.isBlinking()) { ... }`, e faz o player piscar: `player.blink(1000);`.", "blink");
      else if (!away && !/\bblink\s*\(/.test(text))
        add(lose.index, 8, "Perguntas se o player está a piscar, mas ele nunca pisca: a seguir a esta linha, escreve `player.blink(1000);`.",
            "Na linha {line} o player perde uma vida, mas nunca pisca.\nA seguir, escreve `player.blink(1000);`: durante esse segundo não perde mais vidas.", "blink");
    }

    try { silentMistakes(); } catch (e) {}   // (a rule that fails never takes the other tips with it)

    function silentMistakes() {
      // ---- Mistakes that run without any error: the game just doesn't do what the student wants ----
      // say(index, length, "o que está mal.", "o que fazer.", anchor)
      function say(index, length, wrong, fix, anchor) { add(index, length, wrong + " " + fix, "Linha {line}: " + wrong + "\n" + fix, anchor); }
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
            say(cAt, cm[3].length, "`" + cm[3] + "()` já foi chamada no `run()`: assim corre duas vezes de cada vez.", "Apaga uma das duas.", "regras");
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
        if (wallIfs[key]) sameIf[key] = { at: m.index, length: m[0].length, name: m[1], axis: m[2], first: wallIfs[key], other: other };
        wallIfs[key] = lineAt(m.index);
      });
      Object.keys(sameIf).forEach(function (k) {
        var s = sameIf[k], o = s.axis === "X" ? "Y" : "X", low = o.toLowerCase();
        if (!wallIfs[s.other])
          say(s.at, s.length, "Esta pergunta é igual à da linha " + s.first + ": as duas são para as paredes do " + s.axis + ".",
              "Querias dizer `" + s.name + ".isOnWall" + o + "(" + s.name + "." + low + " + " + s.name + ".speed" + o + ")`?", "bounce");
      });
      each(new RegExp("(" + NAME + ")\\s*\\.\\s*speed([XY])\\s*=\\s*(-?)\\s*\\1\\s*\\.\\s*speed([XY])\\s*(?=[;\\n}])", "g"), function (m) {
        var a = around(m.index), wall = a.conds.map(function (c) { return (c.match(/isOnWall[XY]/g) || []).map(function (w) { return w.slice(-1); }); })[0] || [];
        var right = wall.length === 1 ? wall[0] : m[2], full = "`" + m[1] + ".speed" + right + " = -" + m[1] + ".speed" + right + ";`";
        var key = blockOf(blockOf(m.index).open).open + ":" + m[1] + wall[0];
        if (m[2] !== m[4])
          say(m.index, m[0].length, "Misturaste o X e o Y: `speed" + m[2] + "` passa a ser a `speed" + m[4] + "`.", "Usa o mesmo dos dois lados: " + full + ".", "bounce");
        else if (!m[3])
          say(m.index, m[0].length, "Esta linha não muda nada: a velocidade fica igual.", "Para virar para o outro lado falta o `-`: " + full + ".", "bounce");
        else if (wall.length === 1 && wall[0] !== m[2] && !sameIf[key]) {
          var bl = blockOf(m.index).open;
          if (!new RegExp("speed" + wall[0] + "\\s*=\\s*-").test(text.slice(bl, matchClose(bl, "{", "}"))))
            say(m.index, m[0].length, "Bateu numa parede do " + wall[0] + ", mas quem vira é a `speed" + m[2] + "`.", "Aqui é " + full + ".", "bounce");
        }
      });
      each(new RegExp("(" + NAME + ")\\s*\\.\\s*([xy])\\s*=\\s*-\\s*\\1\\s*\\.\\s*[xy]\\s*(?=[;\\n}])", "g"), function (m) {
        if (around(m.index).conds.some(function (c) { return /isOnWall/.test(c); }))
          say(m.index, m[0].length, "Assim mudas o `" + m[1] + "` de sítio, em vez de mudares a direção.", "A direção está na velocidade: `" + m[1] + ".speed" + m[2].toUpperCase() + " = -" + m[1] + ".speed" + m[2].toUpperCase() + ";`.", "bounce");
      });
      // player.y = player.x + ySpeed   player.x = player.x + ySpeed
      each(new RegExp("(" + NAME + ")\\s*\\.\\s*([xy])\\s*=\\s*\\1\\s*\\.\\s*([xy])\\s*[-+]\\s*((?:" + NAME + "\\s*\\.\\s*)?" + NAME + ")\\s*(?=[;\\n}])", "g"), function (m) {
        var axis = (/speed([XY])$/.exec(m[4]) || /^([xy])Speed$/.exec(m[4]) || [])[1];
        if (m[2] !== m[3] || (axis && axis.toLowerCase() !== m[2])) {
          var term = axis ? m[4].replace(/speed[XY]$/, "speed" + m[2].toUpperCase()).replace(/^[xy]Speed$/, m[2] + "Speed") : m[4];
          say(m.index, m[0].length, "Esta conta mistura o `x` com o `y`.", "Usa o mesmo dos dois lados: `" + m[1] + "." + m[2] + " = " + m[1] + "." + m[2] + " + " + term + ";`.", "walls-coord");
        }
      });
      each(new RegExp("(" + NAME + ")\\s*\\.\\s*(isOnWall|staysOnScreen)([XY])\\s*\\(\\s*\\)", "g"), function (m) {
        var ax = m[3].toLowerCase();
        say(m.index, m[0].length, "`" + m[2] + m[3] + "` precisa de saber a coordenada: os `( )` estão vazios.",
            "Escreve `" + m[1] + "." + m[2] + m[3] + "(" + m[1] + "." + ax + " + " + (m[2] === "isOnWall" ? m[1] + ".speed" + m[3] : ax + "Speed") + ")`.", m[2] === "isOnWall" ? "bounce" : "walls");
      });

      // -enemy.speedX;   on its own
      each(new RegExp("(^|[;{}\\n])([ \\t]*)-\\s*((" + NAME + ")\\s*\\.\\s*" + NAME + ")[ \\t]*(?=[;\\n}])", "g"), function (m) {
        if (/[-+*\/%=<>!&|?:,.(\[]$/.test(text.slice(0, m.index + m[1].length).replace(/\s+$/, ""))) return;
        say(m.index + m[1].length + m[2].length, m[0].length - m[1].length - m[2].length, "Esta conta não fica guardada em lado nenhum: nada muda.", "Escreve `" + m[3] + " = -" + m[3] + ";`.", "bounce");
      });
      each(/\bloop\s*\(\s*(\d+)\s*,/g, function (m) {
        if (+m[1] > 500) say(m.index, m[0].length, m[1] + " de uma vez é muito: o jogo fica lento.", "Experimenta com menos, por exemplo `loop(20, ...)`.", "list");
      });

      // -- The same line twice: enemy.speedX = 2; enemy.speedX = 2; --
      var repeatedOf = {};
      each(new RegExp("(^|[;{}\\n])([ \\t]*)(" + NAME + ")\\s*\\.\\s*(" + NAME + ")\\s*=\\s*([^=;\\n][^;\\n]*);?[ \\t]*\\n\\s*\\3\\s*\\.\\s*\\4\\s*=(?!=)\\s*([^;\\n]+)", "g"), function (m) {
        if (new RegExp("\\b" + esc(m[3]) + "\\s*\\.\\s*" + esc(m[4]) + "\\b").test(m[6]) || /^\s*function/.test(m[5])) return;   // speedX = speedX * 2: goes on from the first
        var second = m.index + m[0].length - (/[^\n]*$/.exec(m[0])[0].replace(/^\s+/, "").length), other = twin(m[4]), line1 = lineAt(m.index + m[1].length + m[2].length);
        var missing = other && !new RegExp("(^|[^.\\w$])" + esc(m[3]) + "\\s*\\.\\s*" + other + "\\s*=(?!=|\\s*-?\\s*" + esc(m[3]) + "\\b)").test(text);
        repeatedOf[m[3]] = true;
        say(second, m[0].length - (second - m.index), "`" + m[3] + "." + m[4] + "` já tinha um valor na linha " + line1 + ": só conta o último.",
            missing ? "Querias dizer `" + m[3] + "." + other + "`?" : "Apaga a linha que está a mais.", /^speed/.test(m[4]) ? "enemy" : "objetos-js");
      });
      // player = Draw.square(); player = Draw.image(); : the first one stays on the screen, and nothing moves it.
      var made = {};
      each(new RegExp("(^|[^.\\w$])(" + NAME + ")\\s*=\\s*Draw\\s*\\.\\s*(" + NAME + ")", "g"), function (m) {
        var at = m.index + m[1].length, key = blockOf(at).open + ":" + m[2];
        if (made[key]) say(at, m[2].length, "O `" + m[2] + "` é criado duas vezes: o da linha " + made[key] + " fica parado no ecrã.", "Apaga a linha " + made[key] + ".", m[3] === "image" ? "picture" : "objetos-criar");
        made[key] = lineAt(at);
      });
      // An enemy that checks the walls but never got a speed.
      Object.keys(objects).forEach(function (o) {
        if (repeatedOf[o]) return;
        var none = ["X", "Y"].filter(function (a) {
          return new RegExp("\\b" + esc(o) + "\\s*\\.\\s*isOnWall" + a + "\\s*\\(").test(text) &&
                 !new RegExp("\\b" + esc(o) + "\\s*\\.\\s*speed" + a + "\\s*=(?!=|\\s*-?\\s*" + esc(o) + "\\s*\\.)").test(text) &&
                 !new RegExp("\\bspeed" + a + "\\s*:").test(text) && !new RegExp("\\b" + esc(o) + "\\s*\\.\\s*speed" + a.toLowerCase() + "\\b").test(text);
        });
        if (!none.length) return;
        var at = new RegExp("(^|[^.\\w$])" + esc(o) + "\\s*=\\s*Draw").exec(text);
        say(at.index + at[1].length, o.length, none.length > 1 ? "O `" + o + "` ainda não tem velocidade: fica parado." : "O `" + o + "` não tem `speed" + none[0] + "`: só anda " + (none[0] === "Y" ? "para os lados." : "para cima e para baixo."),
            "No `" + startName + "`, depois de o criares, escreve " + none.map(function (a) { return "`" + o + ".speed" + a + " = 2;`"; }).join(" e ") + ".", "enemy");
      });

      // -- Functions: the ( ) that are missing, and where they are called --
      var withParens = METHODS.concat(OWNED.Game, OWNED.Keyboard, ["add", "count"]).filter(function (n) { return n !== "isGameOver" && PROPERTIES.indexOf(n) < 0; });
      each(new RegExp("(^|[;{}\\n])([ \\t]*)([^;{}\\n=:?]*\\.\\s*(" + withParens.join("|") + "))[ \\t]*(?=[;\\n}]|$)", "g"), function (m) {
        if (/^\s*[.(]/.test(text.slice(m.index + m[0].length)) || /^\s*(return|let|const|var)\b|,\s*$/.test(m[3]) || /[(,]\s*$/.test(text.slice(0, m.index + 1))) return;
        say(m.index + m[1].length + m[2].length, m[3].length, "Faltam os `( )`: sem eles, a `" + m[4] + "` não corre.", "Escreve `" + code.substr(m.index + m[1].length + m[2].length, m[3].length).trim() + (m[4] === "gameOver" ? "(\"GAME OVER\");`." : "();`."), m[4] === "restart" ? "restart" : m[4] === "gameOver" ? "gameover" : "objeto-funcoes");
      });
      decls.forEach(function (v) {
        if (!v.fn || v.name === "run" || v.name === "start" || !startAt || runClose < 0) return;
        var all = new RegExp("(^|[^.\\w$])" + esc(v.name) + "\\s*\\(", "g"), c, first = -1, only = true;
        while ((c = all.exec(text))) { if (inStart(c.index)) { if (first < 0) first = c.index + c[1].length; } else only = false; }
        var fo = text.indexOf("{", v.end), body = fo >= 0 ? text.slice(fo, matchClose(fo, "{", "}")) : "";
        if (first >= 0 && only && /\bisTouching\b|\bisOnWall[XY]\b/.test(body))
          say(first, v.name.length, "No `start()`, a `" + v.name + "` só corre uma vez, quando o jogo abre.", "Chama-a no `run()`: `" + v.name + "();`.", "regras");
      });
      if (!declared.game && !newApi)
        each(new RegExp("(^|[^.\\w$])game\\s*\\.\\s*(" + OWNED.Game.join("|") + ")\\b", "g"), function (m) {
          say(m.index + m[1].length, 4, "`game` não existe: as maiúsculas contam.", "Escreve `Game." + m[2] + "`, com G grande.", "ref-game");
        });
      each(/\bGame\s*\.\s*gameOver\s*\([^()]*\)\s*;?\s*Game\s*\.\s*restart\s*\(/g, function (m) {
        say(m.index + m[0].lastIndexOf("Game"), 12, "O jogo recomeça logo a seguir ao game over: a mensagem nem se vê.", "Apaga este `Game.restart()` e põe-no numa tecla: `enter: function () { Game.restart(); }`.", "restart");
      });

      // -- The end of the file: start and run --
      each(/\b(?:Game\s*\.\s*(startGame|onUpdate))\s*\(\s*(start|run)\s*\(\s*\)\s*\)/g, function (m) {
        say(m.index, m[0].length, "Aqui vai só o nome da função, sem `( )`: com eles, a `" + m[2] + "` corre logo, uma vez só.", "Escreve `Game." + m[1] + "(" + m[2] + ");`.", m[1] === "startGame" ? "game-start" : "game-run");
      });
      if (has(/\bGame\s*\.\s*createGame\b/)) {
        if (startAt && !has(/\bGame\s*\.\s*startGame\s*\(\s*\w/)) say(startAt.index, 9, "Falta começar o jogo: a `start` nunca corre.", "No fim do ficheiro, escreve `Game.startGame(start);`.", "game-start");
        if (runAt && !has(/\bGame\s*\.\s*onUpdate\s*\(/)) say(runAt.index, 7, "O jogo não sabe que tem de correr a `run`.", "No fim do ficheiro, escreve `Game.onUpdate(run);`.", "game-run");
      }

      // -- isTouching, getTouching --
      function touched(what, at, length, arg, raw) {
        var str = /^\s*["']([\w$]+)["']\s*$/.exec(raw);
        if (!arg.trim() && !str) say(at, length, "`" + what + "` precisa de saber em quê: os `( )` estão vazios.", "Escreve lá dentro o objeto ou a lista: `player." + what + "(" + (what === "getTouching" && lists.length ? lists[0] : objects.enemy ? "enemy" : "coin") + ")`.", what === "getTouching" ? "touch-list" : "if");
        else if (str && declared[str[1]] && !/\bname\s*:/.test(text)) say(at, length, "Com aspas é só um texto, não é o objeto `" + str[1] + "`.", "Tira as aspas: `" + what + "(" + str[1] + ")`.", "if");
        else if (/,|\|\||&&/.test(arg)) say(at, length, "`" + what + "` só recebe uma coisa de cada vez.", "Junta-as numa lista, e pergunta por ela: `" + what + "(enemies)`.", "list");
        else if (/\[\s*\d+\s*\]/.test(arg)) say(at, length, "`" + arg.trim() + "` é só um dos objetos da lista.", "Para todos, usa a lista inteira: `" + what + "(" + arg.trim().replace(/\s*\[.*/, "") + ")`.", "touch-list");
      }
      each(new RegExp("(" + NAME + ")\\s*\\.\\s*(isTouching|getTouching)\\s*\\(", "g"), function (m) {
        var open = m.index + m[0].length - 1, close = matchClose(open, "(", ")");
        if (close < 0) return;
        var arg = text.slice(open + 1, close), raw = code.slice(open + 1, close);
        if (arg.trim() === m[1]) say(m.index, close + 1 - m.index, "O `" + m[1] + "` está sempre a tocar em si próprio.", "Escreve entre `( )` em que é que ele toca: `" + m[1] + "." + m[2] + "(" + (m[1] === "enemy" ? "player" : "enemy") + ")`.", "if");
        else touched(m[2], m.index, close + 1 - m.index, arg, raw);
        if (m[2] === "getTouching") {
          var inIf = around(m.index).conds.map(function (c) { return (/isTouching\s*\(\s*([\w$]+)\s*\)/.exec(c) || [])[1]; }).filter(Boolean)[0];
          if (inIf && declared[inIf] && /^\s*[\w$]+\s*$/.test(arg) && arg.trim() !== inIf && arg.trim() !== m[1])
            say(m.index, close + 1 - m.index, "O `if` pergunta por `" + inIf + "`, mas aqui procuras em `" + arg.trim() + "`.", "Usa o mesmo nos dois: `" + m[1] + ".getTouching(" + inIf + ")`.", "touch-list");
        }
      });

      // -- The lists --
      lists.forEach(function (l) {
        var L = "(^|[^.\\w$])" + esc(l);
        each(new RegExp(L + "\\s*=\\s*Draw\\s*\\.", "g"), function (m) {
          say(m.index + m[1].length, l.length, "Assim `" + l + "` deixa de ser a lista e passa a ser só um objeto.", "Para o juntar à lista: `" + l + ".add(Draw...);`.", "list");
        });
        each(new RegExp(L + "\\s*\\.\\s*count\\b(?!\\s*\\()", "g"), function (m) {
          say(m.index + m[1].length, m[0].length - m[1].length, "Faltam os `( )`: `count` é uma função.", "Escreve `" + l + ".count()`.", "list");
        });
        each(new RegExp(L + "\\s*\\.\\s*remove\\s*\\(\\s*(" + esc(l) + ")?\\s*\\)", "g"), function (m) {
          say(m.index + m[1].length, m[0].length - m[1].length, "`remove` precisa de saber qual é o objeto a tirar.", "Escreve `" + l + ".remove(player.getTouching(" + l + "));`.", "touch-list");
        });
        each(new RegExp(L + "\\s*\\.\\s*(speedX|speedY|x|y|color|width|height|size|visible)\\b", "g"), function (m) {
          say(m.index + m[1].length, m[0].length - m[1].length, "`" + l + "` é a lista toda: quem tem `" + m[2] + "` é cada objeto dela.", "Muda o objeto antes de o juntares à lista, ou usa `player.getTouching(" + l + ")." + m[2] + "`.", "touch-list");
        });
        each(new RegExp(L + "\\s*\\.\\s*add\\s*\\(\\s*(" + NAME + ")?", "g"), function (m) {
          var at = m.index + m[1].length, a = around(at), len = m[0].length - m[1].length;
          if (a.other) return;
          if (m[2] && m[2] !== "Draw" && a.loop >= 0 && !new RegExp("(^|[^.\\w$])" + esc(m[2]) + "\\s*=").test(text.slice(a.loop, matchClose(a.loop, "{", "}"))))
            say(at, len, "O `loop` junta sempre o mesmo `" + m[2] + "`: a lista fica só com um.", "Cria um novo de cada vez: `" + l + ".add(Draw.circle({ position: \"random\" }));`.", "list");
          if (!a.fn && startAt && restarts)
            say(at, len, "Isto está fora do `" + startName + "`: depois do `Game.restart()` a lista fica vazia.", "Põe estas linhas dentro do `" + startName + "`.", "restart");
          else if (always[a.fn] && !a.conds.length)
            say(at, len, "A `" + a.fn + "` corre 60 vezes por segundo: junta sempre mais à lista, sem parar.", "Cria os objetos no `" + startName + "`.", "list");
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
          say(m.index, m[0].length - 1, "Falta dizer qual é a imagem.", "O caminho vem primeiro: `Draw.image(\"img/sprites/pacman/2.png\", { position: \"center\" })`.", "picture");
        if (shape !== "image" && shape !== "text" && /^\s*["'`][^"'`]*\.(png|jpe?g|gif|svg)/i.test(raw))
          say(m.index, m[0].length - 1, "`Draw." + shape + "` desenha uma forma, não uma imagem.", "Escreve `Draw.image(...)`.", "picture");
        if (shape !== "image" && /[{,]\s*image\s*:/.test(args))
          say(m.index, m[0].length - 1, "`Draw." + shape + "` não recebe imagens.", "Escreve `Draw.image(\"img/sprites/pacman/2.png\", { position: \"center\" })`.", "picture");
        if (shape === "image" && /^\s*["'][^"']*\\/.test(raw))
          say(m.index, m[0].length - 1, "O caminho da imagem tem `\\`.", "Escreve-o com `/`: `\"img/sprites/pacman/2.png\"`.", "picture");
        if (a.loop >= 0 && !/\b(position|x|y)\s*:/.test(args) && !/getNewPosition|setPosition|\.\s*[xy]\s*=/.test(text.slice(a.loop, matchClose(a.loop, "{", "}"))))
          say(m.index, m[0].length - 1, "O `loop` põe-nos todos no mesmo sítio, uns em cima dos outros: parece só um.", "Escreve `position: \"random\"` dentro das `{ }`.", "list");
        if (!a.other && always[a.fn] && !a.conds.length && !lists.some(function (l) { return new RegExp("\\b" + esc(l) + "\\s*\\.\\s*add\\s*\\(\\s*$").test(text.slice(0, m.index)); }))
          say(m.index, m[0].length - 1, "A `" + a.fn + "` corre 60 vezes por segundo: cria sempre mais um, e o jogo fica lento.", "Cria os objetos no `" + startName + "`.", "objetos-criar");
        // { colour: "red" }: an option that doesn't exist is ignored.
        var brace = text.indexOf("{", open);
        if (brace > 0 && brace < close) {
          var opt = new RegExp("[{,]\\s*(" + NAME + ")\\s*:", "g"), o, part = text.slice(brace, close);
          while ((o = opt.exec(part))) {
            opt.lastIndex = o.index + o[0].length;
            var oAt = brace + o.index + o[0].indexOf(o[1], 1);
            if (OPTIONS.indexOf(o[1]) >= 0 || depth[oAt] !== depth[brace] + 1) continue;
            var good = OTHER_NAMES[o[1].toLowerCase()] || closest(o[1], OPTIONS);
            if (good) say(oAt, o[1].length, "O `Draw` não conhece `" + o[1] + "`.", "Querias dizer `" + good + "`?", "ref-draw");
          }
        }
      });
      // "centre", "amarelo": the right place for a word, but not one the library knows. (Read from the code: text has no strings.)
      function strings(re, fn) { var m; while ((m = re.exec(code))) if (text[m.index] === code[m.index]) fn(m); }
      strings(/\bposition\s*:\s*(["'])([^"'\n]*)\1/g, function (m) {
        if (m[2] === "random" || m[2] === "center") return;
        say(m.index, m[0].length, "`position` só conhece `\"random\"` (ao acaso) e `\"center\"` (no meio).", "Querias dizer `\"" + (/^r|alea|calhas/i.test(m[2]) ? "random" : "center") + "\"`?", "ref-draw");
      });
      strings(/\b(?:color\s*[:=](?!=)|setColor\s*\()\s*(["'])([^"'\n]*)\1/g, function (m) {
        if (m[2] === "dark" || !window.CSS || !CSS.supports || CSS.supports("color", m[2])) return;
        var cor = CORES[m[2].toLowerCase()] || closest(m[2].toLowerCase(), ["blue", "red", "yellow", "white", "black", "green", "orange", "purple", "pink", "gray", "brown"]);
        say(m.index, m[0].length, "Não conheço a cor `\"" + m[2] + "\"`.", cor ? "Querias dizer `\"" + cor + "\"`?" : "As cores escrevem-se em inglês: `\"red\"`, `\"blue\"`...", "ref-draw");
      });
      strings(/\b(lives|score|speedX|speedY|speed|x|y|width|height|size)\s*=\s*(["'])(-?\d+(?:\.\d+)?)\2|\bloop\s*\(\s*(["'])(\d+)\4/g, function (m) {
        var n = m[3] || m[5];
        say(m.index, m[0].length, "Com aspas, `\"" + n + "\"` é um texto, não um número.", "Tira as aspas: `" + (m[1] ? m[1] + " = " + n : "loop(" + n + ", ...)") + "`.", "variaveis");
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
            say(k.index, name.length, "Não conheço a tecla `" + name + "`.", good ? "Querias dizer `" + good + "`?" : "As teclas são `up`, `down`, `left`, `right`, `space`, `enter` ou uma letra.", "ref-keyboard");
            continue;
          }
          var fOpen = text.indexOf("{", k.index);
          if (!/^\s*function\b/.test(text.slice(k.index + k[0].length)) || fOpen < 0) continue;
          var body = text.slice(fOpen, matchClose(fOpen, "{", "}")), dir = { w: "up", s: "down", a: "left", d: "right" }[low] || low;
          var mv = new RegExp("(" + NAME + ")\\s*\\.\\s*move\\s*\\(([^()]*)\\)").exec(body);
          if (mv && /^(up|down|left|right)$/.test(dir)) {
            var parts = mv[2].split(","), side = dir === "left" || dir === "right", back = dir === "left" || dir === "up";
          // player.move of the student may take away instead of adding (player.x = player.x - x): then the signs are the other way round.
          var ownMove = new RegExp("\\.\\s*move\\s*=\\s*function\\b[^{]*\\{").exec(text);
          if (ownMove) {
            var moveOpen = ownMove.index + ownMove[0].length - 1, moveBody = text.slice(moveOpen, matchClose(moveOpen, "{", "}"));
            if ((side ? /\.\s*x\s*(?:-=|=[^;\n]*\.\s*x\s*-)/ : /\.\s*y\s*(?:-=|=[^;\n]*\.\s*y\s*-)/).test(moveBody)) back = !back;
          }
            var simple = /^\s*-?\s*[\w$.]+\s*$/, zero = /^\s*-?0\s*$/, at = fOpen + mv.index, amount = (parts.filter(function (p) { return p && !zero.test(p); })[0] || "speed").replace(/[-\s]/g, "");
            var right = "`" + mv[1] + ".move(" + (side ? (back ? "-" : "") + amount + ", 0" : "0, " + (back ? "-" : "") + amount) + ")`";
            if (parts.length === 1) {
              if (mv[2].trim()) say(at, mv[0].length, "`move` precisa de dois valores: quanto anda no x e quanto anda no y.", "Escreve " + right + ".", "speed");
            } else if (parts.length === 2 && simple.test(parts[0]) && simple.test(parts[1])) {
              var main = side ? parts[0] : parts[1], rest = side ? parts[1] : parts[0];
              if (zero.test(main) && !zero.test(rest)) say(at, mv[0].length, "A tecla `" + name + "` mexe o player " + (side ? "para cima ou para baixo." : "para os lados."), "Troca a ordem: " + right + " (primeiro o x, depois o y).", "speed");
              else if (!zero.test(main) && zero.test(rest) && /^\s*-/.test(main) !== back)
                say(at, mv[0].length, "A tecla `" + name + "` mexe o player ao contrário.", back ? "Falta o `-`: " + right + "." : "Tira o `-`: " + right + ".", "speed");
            }
          }
          var fl = /\bflipX\s*=\s*(true|false)\b/.exec(body);
          if (!fl && /\bflip/i.test(body)) flips.unsure = true;   // flipx, flipX = True...: another tip says it
          if (dir === "left" || dir === "right") flips[dir] = { value: fl && fl[1], at: fOpen + (fl ? fl.index : 1), key: name, keyAt: k.index };
        }
      });
      if (flips.left && flips.right && !flips.unsure && (flips.left.value || flips.right.value)) {
        if (flips.left.value === flips.right.value)
          say(flips.right.at, 5, "As duas teclas viram a imagem para o mesmo lado.", "Na `" + flips.left.key + "` é `flipX = true`, e na `" + flips.right.key + "` é `flipX = false`.", "picture");
        else if (!flips.left.value || !flips.right.value) {
          var lacks = flips.left.value ? "right" : "left", other = lacks === "left" ? "right" : "left";
          if (count(/\bflipX\s*=\s*(true|false)\b/g) < 2)
            say(flips[lacks].keyAt, flips[lacks].key.length, "A imagem vira na `" + flips[other].key + "`, mas aqui nunca volta a virar.", "Escreve também `player.flipX = " + (flips[other].value === "true" ? "false" : "true") + ";`.", "picture");
        }
      }
      strings(/\b(flip[XY]|visible|bounce)\s*=\s*(["'])(true|false)\2/g, function (m) {
        say(m.index, m[0].length, "Com aspas, `\"" + m[3] + "\"` é um texto, e conta sempre como `true`.", "Tira as aspas: `" + m[1] + " = " + m[3] + ";`.", "picture");
      });
      // player.flipX === true;   asks, and nobody hears the answer.
      each(new RegExp("(^|[;{}\\n])([ \\t]*)(" + NAME + "(?:\\s*\\.\\s*" + NAME + ")*)\\s*===?\\s*([^=;{}\\n]+?)[ \\t]*(?=[;\\n}])", "g"), function (m) {
        if (/[-+*\/%=<>!&|?:,.(\[]$/.test(text.slice(0, m.index + m[1].length).replace(/\s+$/, "")) || /\)\s*$/.test(m[4]) && !/\(/.test(m[4])) return;
        say(m.index + m[1].length + m[2].length, m[0].length - m[1].length - m[2].length, "`===` pergunta se é igual, não muda nada.", "Para mudar o valor, usa um `=` só: `" + m[3] + " = " + code.substr(m.index + m[0].length - m[4].length - (/[ \t]*$/.exec(m[0])[0].length), m[4].length) + ";`.", "variaveis-mudar");
      });

      // -- Points and speed, when the coin is caught --
      each(new RegExp("(" + NAME + ")\\s*\\.\\s*(score|lives|speedX|speedY|speed)\\s*=\\s*([-+]?)\\s*(\\d+(?:\\.\\d+)?)\\s*(?=[;\\n}])", "g"), function (m) {
        var a = around(m.index), touching = a.conds.some(function (c) { return /isTouching/.test(c); }), n = parseFloat(m[4]);
        if (m[2] === "score" && n && touching)
          say(m.index, m[0].length, "Assim os pontos ficam sempre em " + m[4] + ".", "Para somar, escreve `" + m[1] + ".addScore(" + m[4] + ");`.", "points");
        else if (/^speed/.test(m[2]) && touching && n > 1 && n < 2)
          say(m.index, m[0].length, "Assim a velocidade passa a ser " + m[4] + ", em vez de aumentar.", "Escreve `" + m[1] + "." + m[2] + " = " + m[1] + "." + m[2] + " * " + m[4] + ";`.", "faster");
        else if (m[2] === "lives" && n && always[a.fn] && !a.conds.length && !a.other)
          say(m.index, m[0].length, "A `" + a.fn + "` corre 60 vezes por segundo: as vidas voltam sempre a " + m[4] + ".", "Põe esta linha no `" + startName + "`.", "lives");
      });
      each(/[-+*\/]\s*(\d+)\s*,\s*(\d+)\s*(?=[;\n}])/g, function (m) {
        if (/[(\[,]$/.test(text.slice(0, m.index).replace(/[\w$.\s]+$/, ""))) return;
        say(m.index, m[0].length, "Em JavaScript os números com vírgula escrevem-se com um ponto.", "Escreve `" + m[1] + "." + m[2] + "`.", "faster");
      });
      each(new RegExp("\\.\\s*(speed[XY]?)\\s*=\\s*[\\w$]+\\s*\\.\\s*\\1\\s*\\*\\s*(\\d+(?:\\.\\d+)?)", "g"), function (m) {
        if (parseFloat(m[2]) >= 3) say(m.index + 1, m[0].length - 1, "Vezes " + m[2] + " de cada vez: em duas ou três moedas já nem se vê.", "Experimenta um número pequeno, como `1.1`.", "faster");
      });

      // -- Lives and blinking --
      var who3 = { lives: {}, blinks: {} };
      each(new RegExp("(" + NAME + ")\\s*\\.\\s*lives\\s*=(?!=)", "g"), function (m) { who3.lives[m[1]] = true; });
      each(new RegExp("(" + NAME + ")\\s*\\.\\s*blink\\s*\\(", "g"), function (m) { who3.blinks[m[1]] = true; });
      var alive = Object.keys(who3.lives), blinkers = Object.keys(who3.blinks);
      each(new RegExp("(" + NAME + ")\\s*\\.\\s*loseLife\\s*\\(", "g"), function (m) {
        var a = around(m.index);
        if (alive.length && !who3.lives[m[1]] && m[1] === "player")
          say(m.index, m[0].length - 1, "O `player` perde vidas, mas quem as tem é o `" + alive[0] + "`.", "No `" + startName + "`, escreve `player.lives = 3;`.", "lives");
        else if (alive.length && !who3.lives[m[1]]) say(m.index, m[0].length - 1, "Quem tem vidas é o `" + alive[0] + "`, não o `" + m[1] + "`.", "Escreve `" + alive[0] + ".loseLife();`.", "blink");
        else if (always[a.fn] && !a.other && onlyBlinkConds(a)) say(m.index, m[0].length - 1, "O player perde vidas sem ninguém lhe tocar.", "Põe esta linha dentro de `if (player.isTouching(enemy)) { ... }`.", "blink");
        // Lives, but the first touch ends the game.
        if (!a.fn || !alive.length) return;
        each(/\bGame\s*\.\s*gameOver\s*\(/g, function (g) {
          var b = around(g.index);
          if (b.fn === a.fn && !b.conds.some(function (c) { return /lives|else/.test(c); }) && b.conds.length)
            say(g.index, 13, "O jogo acaba logo no primeiro toque, mesmo com vidas.", "Põe-no dentro de `if (" + m[1] + ".lives === 0) { ... }`.", "no-lives");
        });
      });
      each(new RegExp("(!?)\\s*(" + NAME + ")\\s*\\.\\s*isBlinking\\s*\\(", "g"), function (m) {
        if (blinkers.length && !who3.blinks[m[2]])
          say(m.index, m[0].length - 1, "Perguntas se o `" + m[2] + "` pisca, mas quem pisca é o `" + blinkers[0] + "`.", "Usa o mesmo nos dois: normalmente é o `player` que pisca.", "blink");
      });
      each(new RegExp("\\bif\\s*\\(\\s*(" + NAME + ")\\s*\\.\\s*isBlinking\\s*\\(\\s*\\)\\s*\\)\\s*\\{", "g"), function (m) {
        var open = m.index + m[0].length - 1;
        if (/\bloseLife\b|\bisTouching\b/.test(text.slice(open, matchClose(open, "{", "}"))))
          say(m.index, m[0].length - 1, "Falta o `!`, que quer dizer \"não\": assim só perdes vidas enquanto já estás a piscar.", "Escreve `if (!" + m[1] + ".isBlinking()) {`.", "blink");
      });
      each(new RegExp("(" + NAME + ")\\s*\\.\\s*blink\\s*\\(\\s*(\\d*)\\s*\\)", "g"), function (m) {
        var a = around(m.index);
        if (!m[2]) say(m.index, m[0].length, "`blink` precisa de saber durante quanto tempo.", "1000 é um segundo: `" + m[1] + ".blink(1000);`.", "blink");
        else if (+m[2] < 100) say(m.index, m[0].length, "O tempo é em milésimos de segundo: com " + m[2] + " nem se vê.", "1000 é um segundo: `" + m[1] + ".blink(" + (+m[2] && +m[2] <= 10 ? m[2] : "1") + "000);`.", "blink");
        if (always[a.fn] && !a.other && onlyBlinkConds(a)) say(m.index, m[0].length, "Assim o `" + m[1] + "` está sempre a piscar, e nunca perde vidas.", "Põe esta linha dentro do `if (player.isTouching(enemy)) { ... }`, a seguir ao `player.loseLife();`.", "blink");
      });
      var startLives = (/\.\s*lives\s*=\s*(\d+)/.exec(text) || [])[1];
      each(new RegExp("(" + NAME + ")\\s*\\.\\s*lives\\s*(===?|<)\\s*(\\d+)", "g"), function (m) {
        if (m[2] === "<" && m[3] === "0") say(m.index, m[0].length, "As vidas nunca ficam abaixo de 0.", "Escreve `" + m[1] + ".lives === 0`.", "no-lives");
        else if (m[2] !== "<" && m[3] !== "0" && m[3] === startLives) say(m.index, m[0].length, "Com " + m[3] + " vidas o jogo está a começar, não a acabar.", "Sem vidas é `" + m[1] + ".lives === 0`.", "no-lives");
      });
    }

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
         ghosts: the code that is missing and where, [{ after: line, text, cut? }], to draw in the editor (or []) */
  function problems(code, reported, win) {
    var syntaxList = [], stopped = [], next = [], seen = {}, nested = {};
    function build(key, text, line) {
      var o = { code: code, line: line, win: win }, where = marks(text, o);
      // A bracket never closed: the browser only notices at the end of the code; the line is the one where it goes.
      if (line && where && where.fix && (where.fix.ghost || where.open)) line = where.fix.line;
      return { key: key, brackets: key === "syntax" && isBracketMessage(text) && !!brackets(code), text: text, line: line, hint: explain(text, { code: code, line: line, win: win }), doc: docFor(text, o), marks: where, ghosts: ghostsOf(text, line) };
    }
    function ghostsOf(text, line) {
      var name = missingName(text), hint = name && explain(text, { code: code, line: line, win: win });
      if (!hint) return [];
      if (/ainda não escreveste essa função/.test(hint)) return [{ after: placeFor(code, "functions"), text: newFunction(name) }];
      if (/nenhuma lista/.test(hint)) return [{ after: placeFor(code, "variables"), text: "let " + name + " = newList();" }];
      if (/nenhuma variável/.test(hint)) {
        var start = placeInStart(code), out = [{ after: placeFor(code, "variables"), text: "let " + name + ";" }];
        if (start) out.push({ after: start, text: "  " + name + " = Draw." + (/coin/i.test(name) ? "circle({ color: \"yellow\" });" : "square({ color: \"" + (/player/i.test(name) ? "blue" : "red") + "\" });") });
        return out;
      }
      return [];
    }
    function push(list, p) { if (!seen[p.key]) { seen[p.key] = true; list.push(p); } }

    var tips = lint(code);
    // getTouching(coins) gave null, and the reason is somewhere else: the ; after the if, the list that is no longer a list...
    function causeOf(line) {
      return tips.filter(function (w) {
        return w.line === line && /getTouching/.test(w.message) || w.line < line && w.line > line - 5 && /^Tira o `;`/.test(w.message) || /deixa de ser a lista/.test(w.message);
      })[0];
    }
    var breaking = tips.filter(function (w) { return w.breaks; });
    var squares = breaking.filter(function (w) { return w.breaks.edits; });
    squares.forEach(function (w) {
      var places = w.breaks.edits.map(function (e) {
        var p = { line: e.line, col: e.col, endCol: e.col + 1, swap: true };
        if (e.to) { p.ghost = e.to; p.ghostCol = e.col; }
        return p;
      });
      push(syntaxList, { key: w.breaks.key, brackets: true, text: "", line: places[0].line, doc: w.doc, ghosts: [],
                         hint: blockHint(w.line, w.breaks.of, w.breaks.edits), marks: { fix: places[0], open: null, more: places.slice(1) } });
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
          ghosts: out ? [{ after: placeFor(code, "functions"), text: out.text, cut: out.cut, moved: true }] : []
        };
      });
    }
    (reported || []).forEach(function (r) {
      var text = String(r.text || ""), name = missingName(text);
      if (/SyntaxError/.test(text)) {
        // The [ of the if explains it better than what the browser found after it.
        if (squares.some(function (w) { return !r.line || w.line <= r.line; })) return;
        push(syntaxList, build("syntax", text, r.line));
      } else if (/of null|is null/.test(text) && causeOf(r.line)) {
        var w = causeOf(r.line);
        push(stopped, { key: "cause:" + w.message, text: text, line: w.line, doc: w.doc, ghosts: [], hint: w.tip.replace("\n", "\n→ "),
                        marks: { fix: { line: w.line, col: w.col, endCol: w.endCol }, open: null } });
      } else if (name) push(stopped, nested["fn:" + name] || build("fn:" + name, text, r.line));
      else push(stopped, build(text + ":" + (r.line || 0), text, r.line));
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
  var SHOW = icon("M280 168L280 224L392 224L392 168L280 168zM224 224L224 280L280 280L280 224L224 224zM392 224L392 336L448 336L448 224L392 224zM308 336L308 392L392 392L392 336L308 336zM308 448L308 504L364 504L364 448L308 448z");   // the same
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
    picture: ["session-3/picture.md", "troca-o-quadrado-por-uma-imagem", "Uma imagem para o player"],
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
      else if (isSyntax && isBracketMessage(message)) anchor = "blocos";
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

  window.TumoErrors = { BUG: BUG, INFO: INFO, SHOW: SHOW, LEFT: LEFT, RIGHT: RIGHT, HAND: HAND, CHECK: CHECK, CLOSE: CLOSE, toMarkdown: toMarkdown, exampleApart: exampleApart, explain: explain, marks: marks, lint: lint, problems: problems, editsFor: editsFor, isFixed: isFixed, toHtml: toHtml, brackets: brackets, docFor: docFor };
})();
