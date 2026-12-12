/*  Friendly error messages for students, in Portuguese.
    Used by the editor (editor/index.html) and by the editable code blocks in the students' pages.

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
  // The functions of Game, Draw and Keyboard (tumo-jslab.d.ts), to say "gameOver is Game's: Game.gameOver()".
  var OWNED = {
    Game: ["createGame", "startGame", "onUpdate", "gameOver", "restart", "clear", "stopGame", "delay", "createBackground", "getObjects", "randomPosition"],
    Draw: ["square", "rectangle", "circle", "triangle", "image", "text"],
    Keyboard: ["onHold", "onKeyDown", "onKeyUp"]
  };
  function ownerOf(name) {
    for (var k in OWNED) if (OWNED[k].indexOf(name) >= 0) return k;
    return "";
  }
  // The properties and functions of a drawn object (player, enemy...) and of the game, from tumo-jslab.d.ts.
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
  function unclosedByIndent(code) {
    var lines = blank(code).split("\n");
    for (var i = 0; i < lines.length; i++) {
      var t = lines[i], k = t.search(/[{(\[]\s*$/);
      if (k < 0) continue;
      var indent = indentOf(t), ok = false;
      for (var j = i + 1; j < lines.length; j++) {
        var u = lines[j];
        if (!u.trim()) continue;
        if (indentOf(u) <= indent) { ok = /^\s*[}\])]/.test(u); break; }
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

  // "if (player.isTouching(coin) {": a ( not closed before the { on the same line. -> { line, col } (where the ) goes) | null
  function parenBeforeBrace(code, b) {
    if (!b || b.open !== "(" || !(b.wrong || !b.extra)) return null;
    var line = b.wrong ? b.openLine : b.line, col = b.wrong ? b.openCol : b.col;
    var t = blank(code).split("\n")[line - 1] || "", k = t.lastIndexOf("{");
    if (k < col) return null;
    if ((t.match(/\(/g) || []).length <= (t.match(/\)/g) || []).length) return null;
    var j = k;
    while (j > 0 && /\s/.test(t[j - 1])) j--;
    return { line: line, col: j + 1 };
  }

  function bracketHint(code) {
    var b = bracketProblem(code);
    if (!b) return "";
    var pb = parenBeforeBrace(code, b);
    if (pb) {
      var src = code.split("\n")[pb.line - 1] || "";
      return "Na linha " + pb.line + " falta um `)` antes da `{`: cada `(` precisa do seu `)`.\n→ Fica assim: `" +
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

  // Which function of the guide a line of game rules belongs in, from what it does (null: none of them).
  // -> { fn: "catchCoin", anchor: "catchCoin" } (anchor: in DOCS, the step that creates that function)
  function ruleFor(src) {
    if (/isTouching\s*\(\s*enem|gameOver\s*\(|loseLife\s*\(/.test(src)) return { fn: "touchEnemy", anchor: "touchEnemy" };
    if (/isTouching\s*\(\s*coin|getNewPosition\s*\(|addScore\s*\(/.test(src)) return { fn: "catchCoin", anchor: "catchCoin" };
    if (/isOnWall[XY]?\s*\(|speed[XY]\s*=\s*-/.test(src)) return { fn: "bounceEnemy", anchor: "bounceEnemy" };
    return null;
  }

  // ---- Syntax errors: the code doesn't even start ----
  function syntax(message, code, line) {
    var src = lineOf(code, line);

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
      return "A variável `" + name + "` já foi criada antes com `let`.\n→ Para mudar o valor dela, não repitas o `let`: escreve só `" + name + " = ...`";
    }
    if (/Missing initializer in const/i.test(message))
      return "Uma `const` tem de receber logo um valor: `const speed = 4;`.\n→ Se o valor só vem depois, usa `let`.";
    if (/Illegal return/i.test(message))
      return "O `return` só pode estar dentro de uma função.\n→ Confirma se não fechaste a função `}` antes dele.";
    if (/Unexpected token/i.test(message))
      return bh || "Há um símbolo num sítio onde não era esperado.\n→ Compara esta linha com um exemplo da documentação.";
    return bh;
  }

  // ---- Errors while running: the code started but something went wrong ----
  function running(message, code, line, win) {
    var names = namesIn(code).concat(LIBRARY);
    var m;

    // "enmy is not defined", "x is not defined", "game is not defined"
    if ((m = /^(?:ReferenceError: )?([\w$]+) is not defined/.exec(message))) {
      var name = m[1];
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
      // enemy, coin... used but never declared.
      if (/^(enemy|enemies|coin|coins|player)\d*$/i.test(name))
        return "Ainda não existe nenhuma variável `" + name + "`.\n→ Declara `let " + name + ";` no topo, ao lado de `let player;`, e cria-o no `start`: `" +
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
        if (PROPERTIES.indexOf(key) >= 0) return "`" + what + "` é uma propriedade (um valor), não uma função.\n→ Escreve-a sem `( )`: `" + what + "`";
        var near2 = closest(key, keys);
        if (near2) return "`" + obj + "` não tem a função `" + key + "`.\n→ Querias dizer `" + obj + "." + near2 + "(...)`?";
        return "`" + obj + "` não tem nenhuma função chamada `" + key + "`.\n→ Confirma o nome na documentação (maiúsculas contam).";
      }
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
        var b = bracketProblem(code);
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
      -> [{ line, col, endCol, message, tip }]: message for the console, tip a friendlier version (the editor's 💡 panel) */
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
    function add(index, length, message, tip, anchor) {
      var p = place(index), key = p.line + ":" + message;
      if (flagged[key]) return;
      flagged[key] = true;
      out.push({ line: p.line, col: p.col, endCol: p.col + Math.max(1, length), message: message,
                 tip: (tip || message).replace(/\{line\}/g, p.line), doc: docOf(anchor) });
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
      if (uses <= 0) {
        add(v.at, v.name.length, "Criaste `" + v.name + "`, mas nunca a usas." +
            (/speed/i.test(v.name) ? " Usa-a em vez do número: `player.move(" + v.name + ", 0)`." : ""),
            "Criaste a variável `" + v.name + "` na linha {line}, mas nunca a usas!" +
            (/score|point|ponto/i.test(v.name) ? "\nO objeto `player` já tem um score: podes usar a função `player.addScore(1)` para adicionar um ponto." :
             /speed/i.test(v.name) ? "\nUsa-a em vez do número, por exemplo `player.move(" + v.name + ", 0)`: assim mudas a velocidade num sítio só." :
             /live|vida/i.test(v.name) ? "\nO objeto `player` já pode ter vidas: `player.lives = 3;` e `player.loseLife();`." : ""),
            /score|point|ponto/i.test(v.name) ? "points" : /speed/i.test(v.name) ? "speed" : /live|vida/i.test(v.name) ? "lives" : "variaveis");
      } else if (!v.value && !assigned && !(unkept && v.name === waiting)) {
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
      if (b) add(m.index, 2, "Este `if` está vazio: escreve entre `{ }` o que acontece quando a pergunta dá `true`.",
                 "O `if` da linha {line} está vazio.\nEscreve dentro de `{ }` o código que deve correr apenas quando a pergunta dá `true`.", "if");
    }

    // A line with only a name: it does nothing.
    var lines = text.split("\n");
    lines.forEach(function (t, k) {
      var only = new RegExp("^\\s*(" + NAME + ")\\s*;?\\s*$").exec(t);
      if (!only || isKeyword(only[1])) return;
      var prev = k > 0 ? lines.slice(0, k).join("\n").replace(/\s+$/, "") : "";
      if (/[-+*\/%=<>!&|?:,.(\[]$/.test(prev)) return;   // the end of an expression that started above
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

    out.sort(function (a, b) { return a.line - b.line || a.col - b.col; });
    return out;
  }

  // `code` becomes <code>; "\n→ what to do" goes on its own line, as "👉 what to do 🪄" in <span class="todo"> (highlighted).
  function toHtml(hint) {
    var esc = String(hint).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    esc = esc.replace(/`([^`]+)`/g, "<code>$1</code>");
    var k = esc.indexOf("\n→ ");
    return k < 0 ? esc : esc.slice(0, k) + '<br><span class="todo">👉 ' + esc.slice(k + 3) + " 🪄</span>";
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
    coin: ["session-1/coins.md", "cria-uma-moeda", "Cria uma moeda"],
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
    lives: ["session-3/lives.md", "começar-com-3", "Vidas"],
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

  window.TumoErrors = { explain: explain, marks: marks, lint: lint, toHtml: toHtml, brackets: brackets, docFor: docFor };
})();
