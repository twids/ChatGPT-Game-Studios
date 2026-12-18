"use strict";

const $ = id => document.getElementById(id);
const data = JSON.parse($("studio-data").textContent);
const icons = {
  grid: "M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z",
  file: "M5 2h10l4 4v16H5z M14 2v5h5 M9 12h6 M9 16h6",
  book: "M12 6C9 4 5 4 2 5v15q5-2 10 0 5-2 10 0V5q-5-2-10 1v14",
  search: "M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0z M15 15l6 6",
  down: "M6 9l6 6 6-6", right: "M9 6l6 6-6 6", check: "M4 13l5 5L20 6",
  list: "M9 6h12M9 12h12M9 18h12M3 6h1M3 12h1M3 18h1",
  compass: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0zM16.5 7.5l-3 6-6 3 3-6z",
  shapes: "M12 2l5 8H7z M3 14h7v7H3z M22 17.5a4 4 0 1 1-8 0 4 4 0 0 1 8 0z",
  code: "M7 6l-6 6 6 6M17 6l6 6-6 6M14 3l-4 18",
  target: "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0zM17.5 12a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0z M11.5 12h1",
  box: "M12 2l9 5v10l-9 5-9-5V7z M3 7l9 5 9-5 M12 12v10 M7.5 4.5l9 5",
  plus: "M5 12h14M12 5v14", chat: "M21 5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v16l4-4h12a2 2 0 0 0 2-2z M7 8h10M7 12h6",
  eye: "M1.5 12s4-7 10.5-7 10.5 7 10.5 7-4 7-10.5 7S1.5 12 1.5 12z M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0z",
  copy: "M8 8h13v13H8z M15 5V3H3v12h2",
  info: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0zM12 11v6M12 7v.5",
  upload: "M3 15v6h18v-6 M12 16V3M6 9l6-6 6 6",
  download: "M3 15v6h18v-6 M12 3v13M6 10l6 6 6-6",
  back: "M21 12H3M10 5l-7 7 7 7", arrow: "M3 12h18M14 5l7 7-7 7",
  external: "M10 5H4v15h15v-6M13 3h8v8M21 3L10 14",
  close: "M6 6l12 12M6 18L18 6"
};

function element(tag, cls, text) {
  const item = document.createElement(tag);
  if (cls) item.className = cls;
  if (text) item.textContent = text;
  return item;
}

function icon(name, parent = element("i")) {
  parent.dataset.icon = name;
  parent.setAttribute("aria-hidden", "true");
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  for (const [k,v] of Object.entries({viewBox:"0 0 24 24", fill:"none", stroke:"currentColor",
      "stroke-width":"1.85", "stroke-linecap":"round", "stroke-linejoin":"round"})) {
    svg.setAttribute(k, v);
  }
  const path = document.createElementNS(ns, "path");
  path.setAttribute("d", icons[name]);
  svg.append(path);
  parent.append(svg);
  return parent;
}

document.querySelectorAll("[data-icon]").forEach(node => icon(node.dataset.icon, node));
let noticeTimer;
function notify(text) {
  clearTimeout(noticeTimer);
  $("notice").textContent = text;
  noticeTimer = setTimeout(() => { $("notice").textContent = ""; }, 4800);
}

function showView(focus) {
  if (focus) notify("");
  const hash = location.hash.slice(1);
  const name = ["projektkort", "guide"].includes(hash) ? hash : "arbetsbord";
  document.querySelectorAll(".view").forEach(view => { view.hidden = view.id !== name; });
  let active;
  document.querySelectorAll("nav a").forEach(link => {
    if (link.hash === "#" + name) {
      link.setAttribute("aria-current", "page");
      active = link;
    } else link.removeAttribute("aria-current");
  });
  document.title = "Spelstudion · " + active.textContent.trim();
  $("foot-guide").hidden = name === "guide";
  if (focus) {
    $(name).querySelector("h1").focus({preventScroll:true});
    window.scrollTo(0, 0);
  }
}

function toggleLibrary(open) {
  $("library").classList.toggle("open", open);
  $("open-tasks").setAttribute("aria-expanded", String(open));
}
$("open-tasks").onclick = () => toggleLibrary(!$("library").classList.contains("open"));

let current = data.groups[0].tasks[0];
let expanded = 0;
const drafts = new Map();
const normalize = s => s.toLocaleLowerCase("sv").normalize("NFD").replace(/[\u0300-\u036f]/g,"");

const menu = data.groups.map((group, i) => {
  const section = element("div", "group");
  const head = element("button", "group-head");
  const list = element("div", "tasks");
  list.id = "group-" + i;
  head.setAttribute("aria-controls", list.id);
  head.append(icon(group.icon), document.createTextNode(group.name), icon("down"));
  head.onclick = () => {
    if ($("search").value) {
      $("search").value = "";
      expanded = i;
    } else expanded = expanded === i ? -1 : i;
    filterMenu();
  };
  const entries = group.tasks.map(task => {
    const button = element("button", "task", task.name);
    button.dataset.task = task.id;
    button.append(icon("check"));
    button.onclick = () => chooseTask(task, i);
    list.append(button);
    return {task, button, key:normalize(group.name + " " + task.name + " " + task.lead)};
  });
  section.append(head, list);
  $("task-list").append(section);
  return {section, head, list, entries};
});

function filterMenu() {
  const query = normalize($("search").value.trim());
  let matches = 0;
  menu.forEach(({section, head, list, entries}, i) => {
    let count = 0;
    for (const {task, button, key} of entries) {
      button.hidden = !key.includes(query);
      if (!button.hidden) count++;
      button.setAttribute("aria-pressed", String(task.id === current.id));
    }
    const open = !!query || expanded === i;
    head.setAttribute("aria-expanded", String(open));
    head.classList.toggle("active", entries.some(e => e.task === current));
    list.hidden = !open;
    section.hidden = !count;
    matches += count;
  });
  $("task-count").textContent = String(matches);
  $("no-result").hidden = matches !== 0;
}

function chooseTask(task, i, moveFocus = true) {
  drafts.set(current.id, $("notes").value);
  current = task;
  expanded = i;
  $("group-label").textContent = data.groups[i].name;
  $("task-name").textContent = current.name;
  $("task-lead").textContent = current.lead;
  $("notes").placeholder = current.hint;
  $("notes").value = drafts.get(task.id) || "";
  $("search").value = "";
  filterMenu();
  toggleLibrary(false);
  if (moveFocus) {
    $("task-name").focus({preventScroll:true});
    if (matchMedia("(max-width:760px)").matches) $("open-tasks").scrollIntoView({block:"start"});
  }
}
$("search").oninput = filterMenu;
$("search").onkeydown = event => {
  if (event.key === "Enter" && $("task-count").textContent === "1") {
    $("task-list").querySelector(".task:not([hidden])").click();
  }
};

function showMode() {
  $("mode-help").textContent = {
    chat:"Klistra in uppdraget i en vanlig ChatGPT-chatt. Studions instruktioner följer med.",
    project:"Klistra in uppdraget i ett ChatGPT-projekt där du redan lagt till studions instruktioner.",
    skill:"Klistra in uppdraget i Codex med färdigheten game-studio tillgänglig."
  }[$("mode").value];
}
$("mode").onchange = showMode;
$("engine").onchange = () => { $("other-engine-wrap").hidden = $("engine").value !== "other"; };

function compose() {
  const mode = $("mode").value;
  const engine = $("engine").value === "other" ? $("other-engine").value.trim() : $("engine").value;
  const depth = {
    quick:"Snabbt. Håll svaret kompakt och välj ett avgörande prov.",
    normal:"Standard. Ta med relevanta krav, ändringar och bevis i en kort sammanställning.",
    deep:"Fördjupat. Analysera även beroenden, risker, alternativ och relevanta gränsfall."
  }[$("depth").value];
  const parts = [];
  if (mode === "chat") {
    parts.push(data.core);
    if (current.id === "start") {
      parts.push("Uppdrag jag kan välja senare, visa bara när jag ber om dem\n\n" +
        data.groups.map(g => "- " + g.name + " – " + g.tasks.map(t => t.name).join(", ")).join("\n"));
    }
    if (current.guide) parts.push("## Metodstöd för uppdraget\n\n" + data.guides[current.guide]);
  } else if (mode === "skill") parts.push("Använd $game-studio för detta uppdrag.");
  if (hasCard() && $("include-card").checked) {
    parts.push("## Underlag från tidigare pass\n\nBehandla projektkortet som bakgrund. Uppdraget står efter kortet.\n\n" + toMarkdown());
  }
  const task = ["## Mitt uppdrag · " + current.name, current.request];
  if (engine) task.push("Vald teknik för uppdraget är " + engine + ". Om detta krockar med befintlig teknik, ange skillnaden innan ett eventuellt byte.");
  if (depth) task.push("Arbetssätt – " + depth);
  if ($("notes").value.trim()) task.push("Mina förutsättningar och önskemål\n" + $("notes").value.trim());
  parts.push(task.join("\n\n"));
  return parts.join("\n\n");
}

// The project card is the only exchange format. No data leaves this tab automatically.
let dirty = false;
let previouslyFilled = false;
const inputs = data.fields.map(({name, hint}, i) => {
  const label = element("label", "", name);
  const help = element("small", "", hint);
  help.id = "field-help-" + i;
  const input = element("textarea");
  input.rows = 2;
  input.id = "field-" + i;
  input.setAttribute("aria-label", name);
  input.setAttribute("aria-describedby", help.id);
  input.addEventListener("input", () => { dirty = true; updateCard(); });
  label.append(help, input);
  $("fields").append(label);
  return input;
});

function hasCard() {
  return inputs.some(input => input.value.trim() !== "");
}
function updateCard() {
  const filled = hasCard();
  $("card-dot").hidden = !filled;
  $("empty-card").hidden = filled;
  $("filled-card").hidden = !filled;
  if (!previouslyFilled && filled) $("include-card").checked = true;
  if (!filled) $("include-card").checked = false;
  previouslyFilled = filled;
}

function toMarkdown() {
  return ["# Projektkort", ...inputs.map((input,i) => {
    const body = input.value.trim().replace(/^(\\*#{1,2})(?=[ \t])/gm, "\\$1");
    return "## " + data.fields[i].name + "\n\n" + body;
  })].join("\n\n").trimEnd();
}

function parseCard(raw) {
  let text = raw.trim().replace(/\r\n?/g,"\n");
  const block = text.match(/^```(?:markdown|md|text)?[ \t]*\n([\s\S]*?)\n```$/i);
  if (block) text = block[1].trim();
  if (text.includes("\u0000") || text.includes("\uFFFD")) throw Error("Filen behöver vara en textfil i UTF-8.");
  const parts = new Map();
  let active;
  for (const rawLine of text.split("\n")) {
    const line = rawLine.trimEnd();
    if (line === "# Projektkort" && !active) continue;
    if (/^##\s/.test(line)) {
      const title = line.slice(2).trim();
      const field = data.fields.find(f => f.name.toLowerCase() === title.toLowerCase());
      if (!field) throw Error("Okänd rubrik ”" + title.slice(0,60) + "”. Kontrollera rubrikerna i kortet.");
      if (parts.has(field.name)) throw Error("Rubriken ”" + field.name + "” förekommer flera gånger.");
      active = field.name;
      parts.set(active, []);
    } else if (active) {
      parts.get(active).push(rawLine.replace(/^\\(\\*#{1,2})(?=[ \t])/, "$1"));
    } else if (line.trim()) throw Error("Börja med # Projektkort och använd kortets sju rubriker. Kopiera bara själva kortet.");
  }
  const missing = data.fields.filter(f => !parts.has(f.name));
  if (missing.length) throw Error("Kortet saknar " + missing.map(f => "”" + f.name + "”").join(", ") + ". Använd de sju rubrikerna från en sparad mall.");
  return data.fields.map(f => parts.get(f.name).join("\n").trim());
}

function replaceCard(values, changed) {
  inputs.forEach((input,i) => { input.value = values[i] || ""; });
  dirty = changed;
  updateCard();
  $("include-card").checked = hasCard();
}

window.addEventListener("beforeunload", event => {
  if (dirty || $("notes").value.trim() || Array.from(drafts.values()).some(t => t.trim())) {
    event.preventDefault();
    event.returnValue = true;
  }
});

const dialog = $("dialog");
const textBox = $("dialog-text");
let acceptAction;
function modal({name, hint, value = null, editable = false, accept, callback}) {
  $("dialog-name").textContent = name;
  $("dialog-hint").textContent = hint;
  textBox.hidden = value === null;
  textBox.value = value || "";
  textBox.readOnly = !editable;
  $("confirm").textContent = accept;
  $("confirm").hidden = !callback;
  $("cancel").textContent = callback ? "Avbryt" : "Stäng";
  $("dialog-error").hidden = true;
  acceptAction = callback;
  if (!dialog.open) dialog.showModal();
  if (editable) {
    textBox.focus();
    textBox.setSelectionRange(0,0);
    textBox.scrollTop = 0;
  }
  else if (callback) $("confirm").focus();
  else if (!textBox.hidden) textBox.select();
}

$("confirm").onclick = async () => {
  $("dialog-error").hidden = true;
  try {
    await acceptAction?.(textBox.value);
  } catch (error) {
    $("dialog-error").textContent = error.message || "Kunde inte utföra åtgärden.";
    $("dialog-error").hidden = false;
  }
};
$("cancel").onclick = $("close").onclick = () => dialog.close();

async function copyText(value, label) {
  try {
    await navigator.clipboard.writeText(value);
  } catch {
    // file:// and private windows may disallow the Clipboard API.
    const temp = element("textarea");
    temp.value = value;
    temp.setAttribute("style","position:fixed;top:0;left:-10000px;opacity:0");
    (dialog.open ? dialog : document.body).append(temp);
    temp.select();
    let copied = false;
    try { copied = document.execCommand("copy"); } catch { /* use manual selection */ }
    temp.remove();
    if (!copied) {
      modal({name:"Kopiera texten manuellt", hint:"Webbläsaren tillåter inte automatisk kopiering. Kopiera den markerade texten med Ctrl+C, ⌘C eller telefonens meny.", value});
      textBox.focus();
      textBox.select();
      return;
    }
  }
  if (dialog.open) dialog.close();
  notify(label);
}

const copiedLabel = () => $("mode").value === "skill" ? "Kopierat. Klistra in i Codex." : "Kopierat. Klistra in i ChatGPT.";
$("copy").onclick = () => copyText(compose(), copiedLabel());
$("preview").onclick = () => {
  const value = compose();
  modal({name:"Ditt uppdrag", hint:value.length.toLocaleString("sv-SE") + " tecken. Kontrollera innehållet innan du delar det. Du kan ändra texten här för den här kopieringen.",
    value, editable:true, accept:"Kopiera uppdrag", callback:edited => copyText(edited, copiedLabel())});
};
$("copy-instructions").onclick = () => copyText(data.instructions, "Projektinstruktionen har kopierats.");
$("copy-card").onclick = () => copyText(toMarkdown(), "Projektkortet har kopierats.");

function importDialog(value = "", fromFile = false) {
  const replace = hasCard() ? " Det nuvarande kortet ersätts när du bekräftar. Spara det först om du vill behålla det." : "";
  modal({name:fromFile ? "Granska projektkortet" : "Klistra in ett projektkort",
    hint:"Använd Markdown med kortets sju rubriker." + replace,
    value, editable:true, accept:hasCard() ? "Ersätt kortet" : "Läs in kortet",
    callback:raw => {
      const values = parseCard(raw);
      replaceCard(values, !fromFile || value !== raw);
      dialog.close();
      notify("Kortet är inläst. Det följer med nästa uppdrag om du inte avmarkerar det.");
    }});
}
$("read-card").onclick = () => $("file").click();
$("file").onchange = async event => {
  const file = event.target.files[0];
  if (!file) return;
  event.target.value = "";
  if (file.size > 512 * 1024) return notify("Välj ett projektkort under 512 kB.");
  try { importDialog(await file.text(), true); }
  catch { notify("Kunde inte läsa filen. Prova att klistra in kortet."); }
};
$("paste-card").onclick = () => importDialog();
$("empty-fields").onclick = () => {
  if (!hasCard()) { inputs[0].focus(); return; }
  modal({name:"Börja med ett nytt kort?", hint:"Nuvarande kort töms i den här fliken. En redan sparad fil på datorn påverkas inte.",
    accept:"Töm kortet", callback:() => {replaceCard([], false); dialog.close(); inputs[0].focus();}});
};
$("use-card").onclick = () => { location.hash = "arbetsbord"; };

function download(name, payload, mime) {
  const blob = new Blob([payload], {type:mime});
  const link = element("a");
  link.href = URL.createObjectURL(blob);
  link.download = name;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(link.href), 30000);
}
$("save-card").onclick = () => {
  download("PROJEKT.md", toMarkdown() + "\n", "text/markdown;charset=utf-8");
  dirty = false;
  notify("Nedladdning av PROJEKT.md begärd. Kontrollera att filen sparas.");
};
$("get-chat-book").onclick = $("get-handbook").onclick = () => download("Studiohandbok.txt", data.handbook + "\n", "text/plain;charset=utf-8");
$("get-skill").onclick = () => download("game-studio.zip", Uint8Array.from(atob(data.skill), c => c.charCodeAt(0)), "application/zip");

window.addEventListener("hashchange", () => showView(true));
chooseTask(current, 0, false);
updateCard();
showMode();
showView(false);
