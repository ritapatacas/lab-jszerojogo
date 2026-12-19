/*  "Publicar": puts the student's game online, in the student's own GitHub account.

    1. Login: a GitHub window. It comes back to github.html with a code, and api/publish-token.js (a small server
       function, because GitHub asks for a secret) turns the code into a key. The key stays only in this
       page's memory: never in localStorage, because the computers are shared.
    2. Permission: the student installs the GitHub App once. It can only touch the repositories they choose
       and the ones it creates.
    3. Publish: creates the repository, sends the files in one commit, turns GitHub Pages on and waits for the link.

    It never writes to a repository that it did not create (see isOurs).
    Settings: "publish" in students/config.json. Without them, the menu item opens the guide, with the steps by hand.  */
window.TumoPublish = (function () {
  "use strict";
  var API = "https://api.github.com";
  var DESCRIPTION = "Um jogo feito em JS: do Zero ao Jogo";   // how the games are found again, from any computer
  var MARK = ".jszerojogo";                                    // a file that says the repository is ours
  var PAUSE = 2000;                                            // between tries (ms)

  var options, box, body;
  var token = "", user = null, games = [], busy = false, login = null, waiting = null;

  // ---- GitHub ----
  function fail(text, status) { var e = new Error(text); e.status = status || 0; e.ours = true; return e; }
  function sleep(ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); }

  async function github(method, path, data) {
    var answer;
    try {
      answer = await fetch(API + path, {
        method: method,
        cache: "no-store",
        headers: { Accept: "application/vnd.github+json", Authorization: "Bearer " + token, "X-GitHub-Api-Version": "2022-11-28" },
        body: data ? JSON.stringify(data) : undefined
      });
    } catch (e) { throw fail("Não consegui falar com o GitHub. Tens internet?"); }
    var json = null;
    try { json = await answer.json(); } catch (e) {}
    if (answer.ok) return json;
    if (answer.status === 401) { token = ""; user = null; throw fail("A tua entrada no GitHub acabou. Entra outra vez.", 401); }
    var error = new Error(json && json.message || "Erro " + answer.status);
    error.status = answer.status;
    throw error;
  }
  // Something just created can take a moment to exist for the next request.
  async function patient(job, statuses, tries) {
    for (var i = 1; ; i++) {
      try { return await job(); }
      catch (e) {
        if (i >= (tries || 8) || statuses.indexOf(e.status) < 0) throw e;
        await sleep(PAUSE);
      }
    }
  }
  async function orNull(job) {
    try { return await job; } catch (e) { if (e.status === 404) return null; throw e; }
  }

  function base64(bytes) {
    var text = "";
    for (var i = 0; i < bytes.length; i += 8192) text += String.fromCharCode.apply(null, bytes.subarray(i, i + 8192));
    return btoa(text);
  }
  function escapeHtml(s) { return s.replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  // "O Meu Jogo!" -> "o-meu-jogo": the repository's name, and the end of the link
  function slug(name) {
    return name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60).replace(/-+$/, "");
  }
  // The pictures the code uses that live in the site ("sprites/...", "img/sprites/..."); the ones with a full address stay as they are.
  // sprites: the folders of img/sprites/ (students/sprites.json). A folder in the code takes all its pictures.
  function picturesOf(code, sprites) {
    var found = {}, m, re = /(["'`])((?!\/|\.\.|[a-z]+:)[^"'`\n]+\.(?:png|jpe?g|gif|svg|webp))\1/gi;
    while ((m = re.exec(code))) if (m[2].indexOf("..") < 0) found[m[2].replace(/^\.\//, "").replace(/^sprites\//, "img/sprites/")] = true;
    re = /(["'`])(?:\.\/)?(?:img\/)?sprites\/([\w\/-]+?)\/?\1/g;
    while (sprites && (m = re.exec(code))) {
      var has = sprites[m[2]], base = "img/sprites/" + m[2] + "/";
      if (!has) continue;
      has.slice(1).forEach(function (name) { found[base + name + ".png"] = true; });
      for (var n = 1; n <= has[0]; n++) found[base + n + ".png"] = true;
    }
    return Object.keys(found);
  }
  function pageFor(name) {
    return '<!DOCTYPE html>\n<html lang="pt-PT">\n<head>\n  <meta charset="UTF-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1">\n' +
      "  <title>" + escapeHtml(name) + '</title>\n  <link rel="icon" href="data:,">\n  <style>\n' +
      "    body { margin: 0; min-height: 100vh; background: #000; display: flex; align-items: center; justify-content: center; }\n" +
      '    #jszerojogo canvas { display: block; }\n  </style>\n</head>\n<body>\n  <div id="jszerojogo"></div>\n' +
      '  <script src="jszerojogo.js"></scr' + 'ipt>\n  <script src="game.js"></scr' + "ipt>\n</body>\n</html>\n";
  }

  async function filesOf(name, code, link) {
    var library = await fetch(options.root + "jszerojogo.js");
    if (!library.ok) throw fail("Não consegui ir buscar os ficheiros do jogo. Recarrega a página e tenta outra vez.");
    var files = [
      { path: "index.html", text: pageFor(name) },
      { path: "game.js", text: code },
      { path: "jszerojogo.js", text: await library.text() },
      { path: "README.md", text: "# " + name + "\n\nJoga aqui: <" + link + ">\n\n" + DESCRIPTION + ".\n" },
      { path: ".nojekyll", text: "\n" },
      { path: MARK, text: JSON.stringify({ name: name }) + "\n" }
    ];
    var missing = [];
    var list = await fetch(options.root + "students/sprites.json");
    if (!list.ok) throw fail("Não consegui ir buscar as imagens do jogo. Recarrega a página e tenta outra vez.");
    await Promise.all(picturesOf(code, await list.json()).map(async function (path) {
      var picture = await fetch(options.root + path).catch(function () { return null; });
      if (picture && picture.ok) files.push({ path: path, base64: base64(new Uint8Array(await picture.arrayBuffer())) });
      else missing.push(path);
    }));
    return { files: files, missing: missing };
  }

  async function isOurs(repo) {
    if (repo.description === DESCRIPTION) return true;
    return !!await orNull(github("GET", "/repos/" + repo.full_name + "/contents/" + MARK));
  }

  async function nameIn(path) {
    try {
      var file = await github("GET", path + "/contents/" + MARK);
      return JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(file.content.replace(/\s/g, "")), function (c) { return c.charCodeAt(0); }))).name;
    } catch (e) { return ""; }
  }

  // Returns { link, code, missing, ready }. step(text) says what is being done.
  async function publish(name, code, step) {
    var id = slug(name);
    if (!id) throw fail("Dá um nome ao jogo, com letras ou números.");
    var path = "/repos/" + user.login + "/" + id;
    var link = "https://" + user.login.toLowerCase() + ".github.io/" + id + "/";

    step("A preparar os ficheiros do jogo");
    var repo = await orNull(github("GET", path));
    // (an old name of a renamed repository answers with the new one)
    if (repo && (repo.name.toLowerCase() !== id || !await isOurs(repo)))
      throw fail("Já tens no GitHub um repositório chamado «" + id + "», que não foi feito aqui. Escolhe outro nome para o jogo.");
    if (repo && repo.private) throw fail("O repositório «" + id + "» é privado. Muda-o para público no GitHub, ou escolhe outro nome.");
    var isNew = !repo;
    // An update written with the link's name keeps the game's own name ("o-meu-jogo" -> "O meu jogo").
    if (repo && name === id) name = await nameIn(path) || name;
    var ready = await filesOf(name, code, link);
    if (!isNew) ready.files = ready.files.filter(function (f) { return f.path !== "README.md"; });   // the student may have changed it
    if (isNew) {
      step("A criar o repositório «" + id + "»");
      repo = await github("POST", "/user/repos", { name: id, description: DESCRIPTION, homepage: link, private: false, auto_init: true });
    }

    step("A enviar o teu código");
    var branch = repo.default_branch || "main";
    var head = await patient(function () { return github("GET", path + "/git/ref/heads/" + branch); }, [403, 404, 409]);
    var last = await github("GET", path + "/git/commits/" + head.object.sha);
    var tree = await Promise.all(ready.files.map(async function (f) {
      var entry = { path: f.path, mode: "100644", type: "blob" };
      if (f.base64) entry.sha = (await patient(function () { return github("POST", path + "/git/blobs", { content: f.base64, encoding: "base64" }); }, [403, 404, 409])).sha;
      else entry.content = f.text;
      return entry;
    }));
    // base_tree: whatever else the student has put in the repository stays there
    var next = await patient(function () { return github("POST", path + "/git/trees", { base_tree: last.tree.sha, tree: tree }); }, [403, 404, 409]);
    var sha = head.object.sha;
    if (next.sha !== last.tree.sha) {
      sha = (await github("POST", path + "/git/commits", { message: "Publica o jogo", tree: next.sha, parents: [head.object.sha] })).sha;
      await github("PATCH", path + "/git/refs/heads/" + branch, { sha: sha });
    }

    step("A ligar a página do jogo");
    var page = await orNull(github("GET", path + "/pages"));
    if (!page) {
      try { page = await patient(function () { return github("POST", path + "/pages", { build_type: "legacy", source: { branch: branch, path: "/" } }); }, [403, 404]); }
      catch (e) { if (e.status !== 409) throw e; }   // 409: it is already on
    }
    if (page && page.html_url) link = page.html_url;

    step("À espera que o jogo fique online (1 ou 2 minutos)");
    var online = false;
    for (var i = 0; i < 90 && !online; i++) {
      var build = await orNull(github("GET", path + "/pages/builds/latest"));
      if (build && build.commit === sha) {
        if (build.status === "errored") throw fail("O GitHub não conseguiu pôr a página online. Espera um minuto e carrega outra vez em Publicar.");
        online = build.status === "built";
      }
      if (!online) await sleep(PAUSE);
    }
    return { link: link, fresh: link + "?v=" + sha.slice(0, 7), code: repo.html_url, missing: ready.missing, online: online };
  }

  // ---- Login and permission ----
  function random() { var b = new Uint8Array(32); crypto.getRandomValues(b); return base64(b).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); }
  // Ready before the click: the browser only lets a click open a window.
  async function prepareLogin() {
    var verifier = random();
    var hash = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier)));
    login = { state: random(), verifier: verifier, challenge: base64(hash).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "") };
  }
  var HERE = document.currentScript.src;   // editor/publish.js: github.html is one folder up, next to the home page
  function backTo() { return new URL("../github.html", HERE).href; }
  function popup(url) {
    var w = window.open(url, "tumo-github", "popup,width=720,height=820");
    if (!w) showError(fail("O browser não deixou abrir a janela do GitHub. Autoriza as janelas pop-up desta página e tenta outra vez."));
    return w;
  }
  function startLogin() {
    if (!login) return;
    popup("https://github.com/login/oauth/authorize?client_id=" + encodeURIComponent(options.config.clientId) +
      "&redirect_uri=" + encodeURIComponent(backTo()) + "&state=" + login.state +
      "&code_challenge=" + login.challenge + "&code_challenge_method=S256&prompt=select_account");
  }
  async function finishLogin(message) {
    if (!login || message.state !== login.state) return;   // not the answer to this login
    var used = login;
    login = null;
    prepareLogin();
    if (message.error || !message.code) { showStart("Não entraste no GitHub. Quando quiseres, tenta outra vez."); return; }
    showWaiting("A entrar no GitHub");
    try {
      var answer = await fetch(options.config.api, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: message.code, code_verifier: used.verifier, redirect_uri: backTo() })
      }).catch(function () { throw fail("Não consegui acabar a entrada no GitHub. Tens internet?"); });
      var data = await answer.json().catch(function () { return {}; });
      if (!data.access_token) throw fail("O GitHub não aceitou a entrada. Tenta outra vez.");
      token = data.access_token;
      user = await github("GET", "/user");
      await afterLogin();
    } catch (e) { showStart(textOf(e)); }
  }
  async function isInstalled() {
    var list = await github("GET", "/user/installations?per_page=100");
    return list.installations.some(function (i) { return i.app_slug === options.config.app && i.account && i.account.login === user.login; });
  }
  async function afterLogin() {
    if (!await isInstalled()) { showPermission(); return; }
    clearInterval(waiting);
    var repos = await github("GET", "/user/repos?affiliation=owner&sort=pushed&per_page=100");
    games = repos.filter(function (r) { return r.description === DESCRIPTION; }).map(function (r) { return r.name; });
    showForm();
  }

  // ---- The window ----
  function el(tag, props, children) {
    var e = document.createElement(tag);
    Object.keys(props || {}).forEach(function (k) { e[k] = props[k]; });
    (children || []).forEach(function (c) { e.append(c); });
    return e;
  }
  function show() { body.replaceChildren.apply(body, arguments); }
  function textOf(e) { return e.ours ? e.message : "O GitHub respondeu com um erro: " + e.message; }
  function note(text, bad) { return text ? el("p", { className: bad ? "bad" : "small", textContent: text }) : ""; }
  function button(text, onclick, plain) { return el("button", { type: "button", className: plain ? "plain" : "go", textContent: text, onclick: onclick }); }
  function guide(text) { return button(text, function () { close(); options.openGuide(); }, true); }
  function showError(e) {
    var old = body.querySelector(".bad");
    if (old) old.remove();
    body.append(note(textOf(e), true));
  }
  function showWaiting(text) { show(el("p", { className: "now", textContent: text + "…" })); }

  function showStart(problem) {
    show(
      el("p", { textContent: "Põe o teu jogo online, na tua conta do GitHub, com um link para partilhares." }),
      note("Para teres conta no GitHub precisas de ter 13 anos ou mais. Ainda não tens conta? O guia explica como se cria."),
      button("Entrar no GitHub", startLogin),
      guide("Ver o guia"),
      note(problem, true)
    );
  }
  function showPermission() {
    show(
      el("p", {}, ["Olá, ", el("strong", { textContent: user.login }), "! Falta um passo, só desta primeira vez: deixar o editor criar o repositório do teu jogo."]),
      note("Abre-se uma janela do GitHub. Carrega no botão verde, Install, e volta aqui."),
      button("Dar autorização", function () {
        if (!popup("https://github.com/apps/" + encodeURIComponent(options.config.app) + "/installations/new")) return;
        clearInterval(waiting);
        var tries = 0;
        waiting = setInterval(function () { if (++tries > 60 || !token) clearInterval(waiting); else checkPermission(); }, 4000);
      }),
      button("Sair", logout, true)
    );
  }
  var checking = false;
  async function checkPermission() {
    if (checking || !token || busy) return;
    checking = true;
    try { if (await isInstalled()) await afterLogin(); } catch (e) { clearInterval(waiting); showError(e); }
    checking = false;
  }

  function showForm(problem) {
    var name = el("input", { type: "text", id: "publishName", maxLength: 60, autocomplete: "off", spellcheck: false, value: games[0] || "" , placeholder: "O meu jogo" });
    var link = el("p", { className: "small" });
    var agree = el("input", { type: "checkbox" });
    var go = button("Publicar", function () { start(name.value.trim()); });
    function update() {
      var id = slug(name.value);
      link.textContent = !id ? "O nome do jogo também é o fim do link." :
        (games.indexOf(id) >= 0 ? "Atualiza o jogo que já tens em " : "O link vai ser ") + user.login.toLowerCase() + ".github.io/" + id;
      go.textContent = games.indexOf(id) >= 0 ? "Atualizar o jogo" : "Publicar";
      go.disabled = !id || !agree.checked;
    }
    name.oninput = agree.onchange = update;
    name.onkeydown = function (e) { if (e.key === "Enter" && !go.disabled) go.click(); };
    show(
      el("p", {}, ["Entraste como ", el("strong", { textContent: user.login }), "."]),
      el("label", { htmlFor: "publishName", textContent: "Nome do jogo" }), name, link,
      el("label", { className: "check" }, [agree, el("span", { textContent: "Percebo que o jogo e o código ficam públicos: qualquer pessoa os pode ver. Não escrevi lá o meu nome completo, a morada, nem outros dados pessoais." })]),
      options.hasErrors() ? note("Atenção: o teu jogo tem erros neste momento. Corrige-os antes de o publicares.", true) : "",
      go, button("Sair", logout, true), note(problem, true)
    );
    update();
    name.focus();
  }

  async function start(name) {
    if (busy) return;
    busy = true;
    var list = el("ul", { className: "steps" });
    show(list);
    function step(text) {
      if (list.lastChild) list.lastChild.className = "done";
      list.append(el("li", { className: "now", textContent: text }));
    }
    try {
      var result = await publish(name, options.getCode(), step);
      if (list.lastChild) list.lastChild.className = "done";
      var id = slug(name);
      games = [id].concat(games.filter(function (g) { return g !== id; }));
      showDone(result);
    } catch (e) {
      if (token) showForm(textOf(e)); else showStart(textOf(e));
      var field = document.getElementById("publishName");
      if (field) { field.value = name; field.oninput(); }
    }
    busy = false;
  }

  function showDone(r) {
    var copy = button("Copiar o link", function () {
      navigator.clipboard.writeText(r.link).then(function () { copy.textContent = "Copiado!"; }, function () { copy.textContent = "Copia-o daqui de cima"; });
    }, true);
    show(
      el("p", { className: "big", textContent: r.online ? "O teu jogo está online!" : "Está quase: o GitHub ainda está a preparar a página." }),
      el("p", {}, [el("a", { href: r.fresh, target: "_blank", rel: "noopener", textContent: r.link })]),
      r.online ? "" : note("Abre o link daqui a uns minutos."),
      r.missing.length ? note("Estas imagens não existem, e não aparecem no jogo: " + r.missing.join(", "), true) : "",
      copy,
      el("p", { className: "small" }, ["O código está ", el("a", { href: r.code, target: "_blank", rel: "noopener", textContent: "no teu GitHub" }), ". Mudaste o jogo? Publica outra vez, com o mesmo nome."]),
      button("Sair", logout, true)
    );
  }

  function logout() {
    token = ""; user = null; games = [];
    clearInterval(waiting);
    show(
      el("p", { textContent: "Saíste do editor." }),
      el("p", {}, ["Este computador não é teu? Sai também do ", el("a", { href: "https://github.com/logout", target: "_blank", rel: "noopener", textContent: "GitHub" }), ", para ninguém usar a tua conta."]),
      button("Entrar outra vez", startLogin)
    );
  }

  function build() {
    body = el("div", { className: "content" });
    body.setAttribute("aria-live", "polite");
    var x = el("button", { type: "button", className: "close", textContent: "x", onclick: close });
    x.setAttribute("aria-label", "Fechar");
    box = el("div", { id: "publishModal" }, [el("div", { className: "box" }, [el("h2", { id: "publishTitle", textContent: "Publicar o jogo" }), x, body])]);
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-modal", "true");
    box.setAttribute("aria-labelledby", "publishTitle");
    box.addEventListener("click", function (e) { if (e.target === box) close(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && box.classList.contains("open")) close(); });
    document.body.append(box);
    new BroadcastChannel("tumo-publish").onmessage = function (e) {
      if (!e.data) return;
      if (e.data.installed) checkPermission(); else finishLogin(e.data);
    };
    prepareLogin();
    showStart();
  }
  function close() { box.classList.remove("open"); }
  function configured(c) { return !!(c && c.clientId && c.app && c.api); }

  // o: { config, root, getCode, hasErrors, openGuide }
  function open(o) {
    options = o;
    if (!configured(o.config)) { o.openGuide(); return; }
    if (!box) build();
    if (user && !busy && body.querySelector(".big")) showForm();   // published before: ready to publish again
    box.classList.add("open");
    var first = body.querySelector("input, button");
    if (first) first.focus();
  }
  return { open: open, slug: slug, picturesOf: picturesOf };
})();
