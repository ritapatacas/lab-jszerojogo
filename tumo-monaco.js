/*  Monaco (the editor used by VS Code), set up for jszerojogo.
    Used by the editor (index.html) and by the editable code blocks in the students' pages.

      TumoMonaco.load(function (monaco) { ... })           loads Monaco from the CDN, then calls the function
      TumoMonaco.setup(monaco, { root: ..., allCode: ... }) colours, theme "tumo", autocomplete from jszerojogo.d.ts

    root:    the site's address (where jszerojogo.d.ts is)
    allCode: optional, a function (model) -> the code to look in for "player = Draw..." (default: that model's code).
             The students' pages pass the code of every block, so "player." works in a block that didn't create it.
*/
(function () {
  // Where Monaco comes from: jsDelivr; if it fails, unpkg; if that fails too, our copy in site/vendor/monaco/.
  var here = document.currentScript ? document.currentScript.src : location.href;
  var SOURCES = [
    "https://cdn.jsdelivr.net/npm/monaco-editor@0.52.2/min",
    "https://unpkg.com/monaco-editor@0.52.2/min",
    new URL("vendor/monaco/min", here).href
  ];

  // Several callers (the students' pages have many code blocks) share one load.
  var waiting = null;
  function load(done, fail) {
    if (window.monaco) { done(window.monaco); return; }
    if (waiting) { waiting.push([done, fail]); return; }
    waiting = [[done, fail]];
    function finish(ok) {
      var list = waiting;
      waiting = null;
      list.forEach(function (w) { if (ok) w[0](window.monaco); else if (w[1]) w[1](); });
    }
    done = function () { finish(true); };
    fail = function () { finish(false); };
    function tryFrom(i) {
      if (i >= SOURCES.length) { if (fail) fail(); return; }
      var MONACO = SOURCES[i];
      window.MonacoEnvironment = {
        // The editor's helper scripts may come from another domain, so they are loaded through a small proxy.
        getWorkerUrl: function () {
          var code = "self.MonacoEnvironment={baseUrl:'" + MONACO + "/'};importScripts('" + MONACO + "/vs/base/worker/workerMain.js');";
          return "data:text/javascript;charset=utf-8," + encodeURIComponent(code);
        }
      };
      var loader = document.createElement("script");
      loader.src = MONACO + "/vs/loader.js";
      loader.onload = function () {
        require.config({ paths: { vs: MONACO + "/vs" } });
        require(["vs/editor/editor.main"], function () { done(window.monaco); }, function () { if (fail) fail(); });
      };
      loader.onerror = function () { loader.remove(); tryFrom(i + 1); };
      document.head.appendChild(loader);
    }
    tryFrom(0);
  }

  // ---- Colours: turns "red" / "#3b82f6" inside quotes into a swatch with a colour picker ----
  var pixel = document.createElement("canvas");
  pixel.width = pixel.height = 1;
  var pixelCtx = pixel.getContext("2d", { willReadFrequently: true });

  function parseColor(text) {
    if (/^(inherit|initial|unset|revert|currentcolor)$/i.test(text)) return null;
    var probe = new Option().style;
    probe.color = text;
    if (!probe.color) return null;   // the browser says it is not a colour
    pixelCtx.clearRect(0, 0, 1, 1);
    pixelCtx.fillStyle = text;
    pixelCtx.fillRect(0, 0, 1, 1);
    var d = pixelCtx.getImageData(0, 0, 1, 1).data;
    return { red: d[0] / 255, green: d[1] / 255, blue: d[2] / 255, alpha: d[3] / 255 };
  }

  function toHex(c) {
    function h(v) { var x = Math.round(v * 255).toString(16); return x.length < 2 ? "0" + x : x; }
    return "#" + h(c.red) + h(c.green) + h(c.blue) + (c.alpha < 1 ? h(c.alpha) : "");
  }

  var done = false;   // setup runs once per page (the providers are global to Monaco)

  function setup(monaco, options) {
    if (done) return;
    done = true;
    options = options || {};
    var allCode = options.allCode || function (model) { return model.getValue(); };

    // Different colours for variables, objects, properties and functions.
    monaco.languages.setMonarchTokensProvider("javascript", {
      keywords: ["const", "let", "var", "function", "return", "if", "else", "for", "while", "do", "break",
                 "continue", "switch", "case", "default", "true", "false", "null", "undefined", "new",
                 "this", "of", "in", "typeof"],
      objects: ["Game", "Draw", "Keyboard", "Math", "console"],
      tokenizer: {
        root: [
          [/\/\/.*$/, "comment"],
          [/\/\*/, "comment", "@comment"],
          [/"/, "string", "@dq"],
          [/'/, "string", "@sq"],
          [/`/, "string", "@bt"],
          [/\d+(\.\d+)?/, "number"],
          [/(\.)(\s*)([a-zA-Z_$][\w$]*)(?=\s*\()/, ["delimiter", "", "identifier.method"]],
          [/(\.)(\s*)([a-zA-Z_$][\w$]*)/, ["delimiter", "", "identifier.property"]],
          [/[a-zA-Z_$][\w$]*(?=\s*\()/, { cases: { "@keywords": "keyword", "@default": "identifier.function" } }],
          [/[a-zA-Z_$][\w$]*/, { cases: { "@keywords": "keyword", "@objects": "identifier.object", "@default": "identifier.variable" } }],
          [/[{}()\[\]]/, "delimiter.bracket"],
          [/[;,.:<>=+\-*\/%!&|?]/, "delimiter"]
        ],
        comment: [[/[^\/*]+/, "comment"], [/\*\//, "comment", "@pop"], [/[\/*]/, "comment"]],
        dq: [[/[^\\"]+/, "string"], [/\\./, "string"], [/"/, "string", "@pop"]],
        sq: [[/[^\\']+/, "string"], [/\\./, "string"], [/'/, "string", "@pop"]],
        bt: [[/[^\\`]+/, "string"], [/\\./, "string"], [/`/, "string", "@pop"]]
      }
    });

    monaco.editor.defineTheme("tumo", {
      base: "vs-dark",
      inherit: true,
      rules: [
        { token: "comment", foreground: "6c7a99", fontStyle: "italic" },
        { token: "string", foreground: "a5e075" },
        { token: "number", foreground: "ff9e64" },
        { token: "keyword", foreground: "c792ea" },
        { token: "identifier.object", foreground: "22e4ff", fontStyle: "bold" },
        { token: "identifier.function", foreground: "82aaff" },
        { token: "identifier.method", foreground: "82aaff" },
        { token: "identifier.property", foreground: "ffcb6b" },
        { token: "identifier.variable", foreground: "f07178" },
        { token: "delimiter", foreground: "9aa5c4" }
      ],
      colors: {
        "editor.background": "#1f1f1f",
        "editorGutter.background": "#141414",
        "editorLineNumber.foreground": "#6b6b6b",
        "editorLineNumber.activeForeground": "#bdbdbd",
        "scrollbarSlider.background": "#55555580",
        "scrollbarSlider.hoverBackground": "#777777a0",
        "scrollbarSlider.activeBackground": "#999999b0"
      }
    });

    // Autocomplete and hints for Game, Draw, Keyboard and the loose functions, from jszerojogo.d.ts.
    var js = monaco.languages.typescript.javascriptDefaults;
    js.setCompilerOptions({ target: monaco.languages.typescript.ScriptTarget.ES2020, allowNonTsExtensions: true });
    js.setDiagnosticsOptions({ noSemanticValidation: true, noSyntaxValidation: false });
    fetch(options.root + "jszerojogo.d.ts")
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); })
      .then(function (text) { js.addExtraLib(text, "file:///jszerojogo.d.ts"); addObjectCompletions(text); })
      .catch(function () { console.warn("Sem autocompletar: não foi possível ler o jszerojogo.d.ts."); });

    // "player." shows the properties and functions of a drawn object.
    // The game's variables start as "let player;" and get their object later (in start()),
    // so the editor can't know their type: we look for "player = Draw..." in the code instead.
    function addObjectCompletions(dts) {
      var block = (dts.match(/interface DrawObject \{([\s\S]*?)\n\}/) || [])[1];
      if (!block) return;
      var members = [], seen = {}, doc = "";
      block.split("\n").forEach(function (line) {
        var c = line.match(/\/\*\*\s*(.*?)\s*\*\//);
        if (c) { doc = c[1]; return; }
        var m = line.match(/^\s*(?:readonly\s+)?(\w+)(\(([^)]*)\))?\??:\s*(.+);\s*$/);
        if (!m) return;
        var name = m[1], isMethod = !!m[2];
        if (seen[name]) { doc = ""; return; }
        seen[name] = true;
        var params = isMethod && m[3] ? m[3].split(",").map(function (p) { return p.split(":")[0].replace("?", "").trim(); }) : [];
        members.push({
          label: name,
          kind: isMethod ? monaco.languages.CompletionItemKind.Method : monaco.languages.CompletionItemKind.Property,
          detail: isMethod ? name + "(" + params.join(", ") + ")" : name + ": " + m[4],
          documentation: doc,
          insertText: isMethod ? name + "(" + params.map(function (p, i) { return "${" + (i + 1) + ":" + p + "}"; }).join(", ") + ")" : name,
          insertTextRules: isMethod ? monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet : undefined
        });
        doc = "";
      });
      monaco.languages.registerCompletionItemProvider("javascript", {
        triggerCharacters: ["."],
        provideCompletionItems: function (model, position) {
          var before = model.getLineContent(position.lineNumber).slice(0, position.column - 1);
          // "player.getTouching(coins)." is a drawn object too (the coin it touches).
          var m = before.match(/\.(?:getTouching|touching)\([^()]*\)\.(\w*)$/);
          if (m) m = [m[0], "", m[1]];
          else {
            m = before.match(/([A-Za-z_$][\w$]*)\.(\w*)$/);
            if (!m) return { suggestions: [] };
            var made = new RegExp("\\b" + m[1] + "\\s*=\\s*(Draw\\.\\w+|[\\w$]+\\.(getTouching|touching))\\s*\\(");
            if (!made.test(allCode(model))) return { suggestions: [] };
          }
          var range = { startLineNumber: position.lineNumber, endLineNumber: position.lineNumber, startColumn: position.column - m[2].length, endColumn: position.column };
          return { suggestions: members.map(function (s) { return Object.assign({ range: range }, s); }) };
        }
      });
    }

    // Colour swatches next to colour strings.
    monaco.languages.registerColorProvider("javascript", {
      provideDocumentColors: function (model) {
        var found = [];
        model.findMatches("([\"'])([^\"'\\n]+)\\1", false, true, false, null, true).forEach(function (m) {
          var color = parseColor(m.matches[2]);
          if (!color) return;
          var r = m.range;
          found.push({ color: color, range: new monaco.Range(r.startLineNumber, r.startColumn + 1, r.endLineNumber, r.endColumn - 1) });
        });
        return found;
      },
      provideColorPresentations: function (model, info) {
        return [{ label: toHex(info.color) }];
      }
    });
  }

  window.TumoMonaco = { load: load, setup: setup };
})();
