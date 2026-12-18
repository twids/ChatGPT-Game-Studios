// Kör offline med Node.js och Playwright. Exempel: node verktyg/webbtest.cjs --bilder
"use strict";
const {chromium} = require("playwright");
const {strict: assert} = require("node:assert");
const fs = require("node:fs/promises");
const path = require("node:path");
const {pathToFileURL} = require("node:url");
const root = path.resolve(__dirname, "..");
const target = pathToFileURL(path.join(root, "STARTA.html")).href;
const pictures = process.argv.includes("--bilder");
const output = path.join(root, ".checks", "bilder");

async function getBrowser() {
  if (process.env.STUDIO_BROWSER) return chromium.launch({channel:process.env.STUDIO_BROWSER, headless:true});
  for (const channel of [undefined, "chrome", "msedge"]) {
    try { return await chromium.launch({channel, headless:true}); }
    catch (err) { if (channel === "msedge") throw err; }
  }
}

async function photo(page, name) {
  if (pictures) await page.screenshot({path:path.join(output, name + ".png"), fullPage:true});
}

async function verifyWidth(page) {
  const size = await page.evaluate(() => ({
    width:document.documentElement.clientWidth, content:document.documentElement.scrollWidth,
    cropped:[...document.querySelectorAll("h1,h2,.hero-copy,button,nav a,main,footer,.actions,.card")].filter(
      node => node.offsetWidth && node.scrollWidth > node.clientWidth+2).map(node=>node.id||node.tagName)
  }));
  assert.ok(size.content <= size.width + 1, JSON.stringify(size));
  assert.deepEqual(size.cropped, [], JSON.stringify(size));
}

async function saved(page, selector) {
  const [file] = await Promise.all([page.waitForEvent("download"),page.click(selector)]);
  return {name:file.suggestedFilename(), bytes:await fs.readFile(await file.path())};
}

async function run(browser) {
  const context = await browser.newContext({viewport:{width:1440,height:940},offline:true, acceptDownloads:true});
  const page = await context.newPage();
  const problems = [];
  page.on("pageerror", e => problems.push(e.message));
  page.on("console", msg => {if(msg.type()==="error") problems.push(msg.text());});
  page.on("request", r => {if(/^https?:/.test(r.url())) problems.push("Network " + r.url());});
  page.setDefaultTimeout(4500);
  // Don't change the user's clipboard. Check the string handed to the API.
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", {value:{
      writeText:async text => { if (window.denyCopy) throw Error("denied"); window.copied = text; }
    }});
  });
  const click = selector => page.click(selector);
  const copy = async (selector="#copy") => {await click(selector); return await page.evaluate(() => window.copied);};
  const go = async route => {
    await click('nav a[href="#' + route + '"]');
    await page.waitForSelector("#" + route);
  };
  await page.goto(target);
  await page.waitForSelector("#task-name:not(:empty)");
  assert.ok(await page.evaluate(() => {
    const input = document.getElementById("search");
    const start = input.getBoundingClientRect().left + parseFloat(getComputedStyle(input).paddingLeft);
    return start > document.querySelector(".search i").getBoundingClientRect().right;
  }),"Sökikonen får inte täcka texten.");
  await photo(page,"01-arbetsbord");
  await verifyWidth(page);
  assert.equal(await page.textContent("#task-name"),"Starta studion");
  assert.match(await copy(), /Vänta med att bygga/);
  const config = await page.evaluate(() => JSON.parse(document.getElementById("studio-data").textContent));
  const tasks = config.groups.flatMap(g => g.tasks);
  const firstText = await copy();
  for (const field of config.fields) assert.ok(firstText.includes("## " + field.name));
  assert.ok(config.handbook.includes(config.core));
  for (const task of tasks) assert.ok(firstText.includes(task.name));
  assert.equal(await page.locator(".task").count(), tasks.length);
  for (const task of tasks) {
    await page.fill("#search", task.name);
    await click('[data-task="' + task.id + '"]');
    assert.equal(await page.textContent("#task-name"), task.name);
    assert.equal(await page.locator('.task[aria-pressed=true]').count(), 1);
    await verifyWidth(page);
    for (const mode of ["chat", "project", "skill"]) {
      await page.selectOption("#mode", mode);
      const text = await copy();
      assert.ok(text.includes(task.request));
      assert.equal(text.includes(config.core), mode === "chat");
      assert.equal(text.includes("$game-studio"), mode === "skill");
      if (mode === "chat" && task.guide) assert.ok(text.includes(config.guides[task.guide]));
    }
  }
  console.log(tasks.length + " uppdrag i tre lägen OK");
  await page.fill("#search","xyzzy123");
  assert.ok(await page.isVisible("#no-result"));
  await page.fill("#search","spelbrief");
  await page.press("#search","Enter");
  await page.fill("#notes","Behåll mina åäö.");
  await page.fill("#search","prototyp");
  await click('[data-task="prototype"]');
  assert.equal(await page.inputValue("#notes"),"");
  await page.fill("#search","spelbrief");
  await click('[data-task="brief"]');
  assert.equal(await page.inputValue("#notes"),"Behåll mina åäö.");
  await page.selectOption("#engine","other");
  await page.fill("#other-engine","Annan motor 9");
  await page.selectOption("#depth","deep");
  await click("#preview");
  assert.equal(await page.locator("#dialog-text").evaluate(el => el.scrollTop),0);
  await photo(page, "02-text");
  const prompt = await page.inputValue("#dialog-text");
  assert.match(prompt,/Annan motor 9/);
  assert.match(prompt,/Fördjupat/);
  await page.fill("#dialog-text",prompt+"\nÄndrad för ett tillfälle.");
  assert.equal(await copy("#confirm"),prompt+"\nÄndrad för ett tillfälle.");
  assert.equal(await copy(),prompt);
  await go("projektkort");
  await photo(page,"03-kort");
  const input = "Prövning 0.1 – öppen fråga 🧭\n\n## Inmatad text\n\\## Redan markerad\n#\nNästa rad\n<script>window.injected=true<\/script>";
  await page.fill("#field-0",input);
  await page.fill("#field-3","- Utvärdera\n- Ompröva");
  await page.fill("#field-6","Ny kontroll.");
  const card = await copy("#copy-card");
  const file = await saved(page,"#save-card");
  assert.equal(file.name,"PROJEKT.md");
  assert.equal(file.bytes.toString("utf8"),card+"\n");
  await go("arbetsbord");
  assert.ok((await copy()).includes(card));
  await page.uncheck("#include-card");
  assert.ok(!(await copy()).includes("Prövning 0.1"));
  await go("projektkort");
  await click("#empty-fields");
  await click("#cancel");
  assert.equal(await page.inputValue("#field-0"),input);
  await click("#empty-fields");
  await click("#confirm");
  assert.equal(await page.inputValue("#field-0"),"");
  await page.setInputFiles("#file",{name:file.name,mimeType:"text/markdown",buffer:file.bytes});
  await click("#confirm");
  assert.equal(await page.inputValue("#field-0"),input);
  assert.equal(await copy("#copy-card"),card);
  assert.equal(await page.evaluate(() => window.injected),undefined);
  await click("#paste-card");
  await page.fill("#dialog-text","\x60\x60\x60markdown\r\n"+card.replace("Ny kontroll.","Uppdatering.").replaceAll("\n","\r\n")+"\r\n\x60\x60\x60");
  await click("#confirm");
  assert.equal(await page.inputValue("#field-6"),"Uppdatering.");
  for (const invalid of ["skräp",card+"\n\n## Nästa steg\n\nDubbelt",card.replace("## Beslut och gränser","## Fel rubrik")]) {
    await click("#paste-card");
    await page.fill("#dialog-text",invalid);
    await click("#confirm");
    assert.ok(await page.isVisible("#dialog-error"));
    await click("#cancel");
    assert.equal(await page.inputValue("#field-6"),"Uppdatering.");
  }
  console.log("Projektkort, import, oförändrad text och felhantering OK");
  await go("guide");
  await photo(page,"04-guide");
  assert.equal(await copy("#copy-instructions"),config.instructions);
  for (const [selector, rel] of [["#get-chat-book","ChatGPT/Studiohandbok.txt"],["#get-handbook","ChatGPT/Studiohandbok.txt"],["#get-skill","game-studio.zip"]]) {
    const download = await saved(page,selector);
    assert.equal(download.name,path.basename(rel));
    assert.deepEqual(download.bytes,await fs.readFile(path.join(root,rel)));
  }
  await page.evaluate(() => {window.denyCopy=true; document.execCommand = () => false;});
  await click("#copy-instructions");
  assert.ok(await page.isVisible("#dialog"));
  assert.equal(await page.inputValue("#dialog-text"),config.instructions);
  await page.keyboard.press("Escape");
  console.log("Nedladdningar och manuell kopiering OK");
  await page.close();

  const mobile = await context.newPage();
  mobile.setDefaultTimeout(4500);
  mobile.on("pageerror", e => problems.push(e.message));
  mobile.on("console", msg => {if(msg.type()==="error") problems.push(msg.text());});
  await mobile.goto(target);
  for (const [width,height] of [[1280,720],[1024,768],[870,1000],[760,920],[540,900],[390,844],[320,740]]) {
    await mobile.setViewportSize({width,height});
    await mobile.evaluate(() => window.scrollTo(0,0));
    await photo(mobile,"storlek-"+width);
    await verifyWidth(mobile);
    if (width <= 760) {
      await mobile.click("#open-tasks");
      await mobile.fill("#search","Återskapa");
      await mobile.click('[data-task="bug"]');
      await verifyWidth(mobile);
      assert.equal(await mobile.textContent("#task-name"),"Återskapa och rätta fel");
      await mobile.click("#open-tasks");
      await mobile.fill("#search","starta studion");
      await mobile.click('[data-task="start"]');
    }
    for (const section of ["projektkort","guide","arbetsbord"]) {
      await mobile.click('nav a[href="#' + section + '"]');
      await mobile.waitForSelector("#" + section);
      await verifyWidth(mobile);
    }
  }
  assert.deepEqual(problems,[]);
  console.log("Sju bredder, mobilmeny och offlinekörning utan sidfel OK");
  await context.close();
}

(async () => {
  if (pictures) await fs.mkdir(output,{recursive:true});
  const browser = await getBrowser();
  try {
    console.log("Chromium",browser.version());
    await run(browser);
  } finally {await browser.close();}
})().catch(err => {console.error(err);process.exitCode=1;});
