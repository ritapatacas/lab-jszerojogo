(function () {
  var modal = document.getElementById("features-modal");
  if (!modal) return;

  var ROOT = new URL("..", document.currentScript.src);   // demo/
  var VERSIONS = [   // path: inside demo/
    { path: "", title: "Demo completa" },
    { path: "1/", title: "Sessão 1" },
    { path: "2/", title: "Sessão 2" },
    { path: "3/", title: "Sessão 3" },
    { path: "2px1/", title: "2 jogadores vs. 1 fantasma" },
    { path: "1px1p/", title: "1 jogador vs. 1 jogador" }
  ];

  var current = location.pathname.replace(/index\.html$/, "").replace(/(desktop|mobile)\/$/, "");

  var panel = modal.querySelector(".features-panel");
  var title = panel.querySelector("h2");
  var hint = panel.querySelector(".modal-hint");

  var kicker = document.createElement("p");
  kicker.className = "modal-kicker";
  kicker.textContent = "Demo · JavaScript: do Zero ao Jogo";
  panel.insertBefore(kicker, title);

  var featuresPanel = document.createElement("div");
  featuresPanel.appendChild(panel.querySelector("ul"));

  var versionsPanel = document.createElement("div");
  var list = document.createElement("ul");
  list.className = "versions-list";
  VERSIONS.forEach(function (version) {
    var link = document.createElement("a");
    link.href = new URL(version.path, ROOT).href;
    if (link.pathname === current) link.setAttribute("aria-current", "page");
    var name = document.createElement("span");
    name.textContent = version.title;
    var path = document.createElement("span");
    path.className = "version-path";
    path.textContent = "/demo/" + version.path;
    link.append(name, path);
    var item = document.createElement("li");
    item.appendChild(link);
    list.appendChild(item);
  });
  versionsPanel.appendChild(list);

  var tablist = document.createElement("div");
  tablist.className = "modal-tabs";
  tablist.setAttribute("role", "tablist");

  var tabs = [
    { id: "features", label: "Funcionalidades", panel: featuresPanel },
    { id: "versions", label: "Versões", panel: versionsPanel }
  ].map(function (entry) {
    var tab = document.createElement("button");
    tab.type = "button";
    tab.className = "modal-tab";
    tab.id = "modal-tab-" + entry.id;
    tab.textContent = entry.label;
    tab.setAttribute("role", "tab");
    tab.setAttribute("aria-controls", "modal-panel-" + entry.id);
    entry.panel.id = "modal-panel-" + entry.id;
    entry.panel.setAttribute("role", "tabpanel");
    entry.panel.setAttribute("aria-labelledby", tab.id);
    tab.addEventListener("click", function () { select(tab); });
    tablist.appendChild(tab);
    panel.insertBefore(entry.panel, hint);
    return { tab: tab, panel: entry.panel };
  });
  panel.insertBefore(tablist, tabs[0].panel);

  function select(selected) {
    tabs.forEach(function (entry) {
      var active = entry.tab === selected;
      entry.tab.setAttribute("aria-selected", String(active));
      entry.tab.tabIndex = active ? 0 : -1;
      entry.panel.hidden = !active;
    });
  }

  tablist.addEventListener("keydown", function (event) {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    var index = tabs.findIndex(function (entry) { return entry.tab === document.activeElement; });
    var next = tabs[(index + (event.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length].tab;
    select(next);
    next.focus();
  });

  select(tabs[0].tab);
})();
