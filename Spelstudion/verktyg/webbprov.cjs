// Optional, explicitly invoked local browser checks. Run only on trusted local builds.
"use strict";
const path = require("node:path");
const fs = require("node:fs/promises");
const {createHash} = require("node:crypto");
const {pathToFileURL} = require("node:url");

const usage = `node verktyg/webbprov.cjs <start.html> <ny-resultatmapp> [prov.json]

Öppnar en betrodd lokal HTML-fil i ett tillfälligt webbläsarsammanhang offline.
Sparar bilder, observerade fel och resultat för angivna kontroller.
Kräver Playwright och Chromium, Chrome eller Edge. Inget installeras av verktyget.
Exempel på valfritt prov med korta tidsgränser
{
  "width": 1280, "height": 720,
  "steps": [
    {"click":"#start"},
    {"press":"ArrowRight","holdMs":200},
    {"visible":"#result"},
    {"selector":"#score","contains":"10"}
  ]
}
Godkända kommandon är click, press, visible, selector med contains, point med [x,y] samt waitMs.
Använd CSS-selektorer för element. Granska bilderna själv, särskilt vid Canvas eller WebGL.`;

const check = (condition, message) => {if (!condition) throw Error(message);};
const object = value => value !== null && typeof value === "object" && !Array.isArray(value);
const nonempty = value => typeof value === "string" && value.trim().length > 0;
const integer = (value, min, max) => Number.isInteger(value) && value >= min && value <= max;
const allowedNames = (obj, names) => Object.keys(obj).every(k => names.includes(k));
function planFrom(data) {
  check(object(data) && allowedNames(data, ["width","height","steps"]), "Okänd inställning i provet.");
  const {width=1280, height=720, steps=[]} = data;
  check(integer(width,240,4096) && integer(height,240,4096), "Bildmått ska vara 240–4096 pixlar.");
  check(Array.isArray(steps) && steps.length<=50, "Ange högst 50 steg.");
  for (const [i, step] of steps.entries()) {
    const valid = object(step) && (
      (allowedNames(step,["click"]) && nonempty(step.click)) ||
      (allowedNames(step,["press","holdMs"]) && nonempty(step.press) &&
       (!("holdMs" in step) || integer(step.holdMs,0,5000))) ||
      (allowedNames(step,["point"]) && Array.isArray(step.point) && step.point.length===2 &&
        integer(step.point[0],0,width-1) && integer(step.point[1],0,height-1)) ||
      (allowedNames(step,["visible"]) && nonempty(step.visible)) ||
      (allowedNames(step,["selector","contains"]) && nonempty(step.selector) && nonempty(step.contains)) ||
      (allowedNames(step,["waitMs"]) && integer(step.waitMs,0,5000))
    );
    check(valid, "Felaktigt provsteg " + (i+1) + ". Se --help.");
  }
  return {width,height,steps};
}

async function launch() {
  let chromium;
  try { ({chromium} = require("playwright")); }
  catch { throw Error("Playwright saknas. Kör i en miljö med Playwright eller följ den manuella testguiden."); }
  const channels = process.env.STUDIO_BROWSER ? [process.env.STUDIO_BROWSER] : [undefined, "chrome", "msedge"];
  let cause;
  for (const channel of channels) {
    try { return await chromium.launch({channel, headless:true}); }
    catch (error) { cause=error; }
  }
  throw Error("Kunde inte starta en webbläsare. " + cause.message.split("\n")[0]);
}

async function applyStep(page, step, row) {
  if ("click" in step) return page.locator(step.click).click();
  if ("point" in step) return page.mouse.click(...step.point);
  if ("press" in step) return page.keyboard.press(step.press,{delay:step.holdMs || 0});
  if ("waitMs" in step) return page.waitForTimeout(step.waitMs);
  const target = page.locator("css=" + (step.visible || step.selector));
  await target.waitFor({state:"visible"});
  if ("contains" in step) {
    try {
      await page.waitForFunction(({selector, contains}) => {
        const match = document.querySelector(selector);
        return match && match.innerText?.includes(contains);
      }, step, {timeout:3000});
    } finally {
      row.observeradText = await target.innerText({timeout:500}).then(s => s.slice(0,320)).catch(() => null);
    }
    check(await target.isVisible(), "Elementet försvann vid textkontrollen.");
  }
}

async function execute(entry, out, options) {
  const pageFile = await fs.realpath(entry);
  check(/\.html?$/i.test(pageFile) && (await fs.stat(pageFile)).isFile(), "Startfilen ska vara en lokal HTML-fil.");
  const {width,height,steps} = planFrom(options);
  const digest = createHash("sha256").update(await fs.readFile(pageFile)).digest("hex");
  const browser = await launch();
  try {
    try {await fs.mkdir(out);}
    catch (err) {
      if (err.code === "EEXIST") throw Error("Resultatmappen finns redan. Välj ett nytt namn.");
      throw err;
    }
    const report = {startfil:path.basename(pageFile), sha256:digest, tid:new Date().toISOString(),
      chromium:browser.version(), bredd:width, höjd:height, startad:false, steg:[], fel:[], bilder:[],
      kontroller:0, visuellGranskning:"Återstår", mänskligtSpeltest:"Ej bedömt"};
    const context = await browser.newContext({viewport:{width,height},offline:true,serviceWorkers:"block",acceptDownloads:false});
    const page = await context.newPage();
    page.setDefaultTimeout(3500);
    page.setDefaultNavigationTimeout(12000);
    const logError = msg => {
      const short = String(msg).split("\n")[0].slice(0,480);
      if (report.fel.length < 60 && !report.fel.includes(short)) report.fel.push(short);
    };
    context.on("page", popup => {if (popup!==page) {logError("Sidan öppnade ett nytt fönster."); popup.close().catch(()=>{});}});
    page.on("pageerror", e => logError(e.message));
    page.on("console", msg => {if(msg.type()==="error") logError(msg.text());});
    page.on("dialog", dialog => {logError("Dialogruta av typen " + dialog.type()); dialog.dismiss().catch(()=>{});});
    page.on("requestfailed", req => logError("Resursfel (" + req.resourceType() + ") " + req.failure()?.errorText));
    const shot = async index => {
      const name = String(index).padStart(2,"0") + ".png";
      await page.screenshot({path:path.join(out,name),timeout:5000});
      report.bilder.push(name);
    };
    try {
      await page.goto(pathToFileURL(pageFile).href, {waitUntil:"load"});
      await page.waitForTimeout(300);
      report.startad=true;
      await shot(0);
      for (const [i,step] of steps.entries()) {
        const row = {nr:i+1,uppgift:step,utfall:"Ej utfört"};
        report.steg.push(row);
        const assertion = "visible" in step || "contains" in step;
        try {
          await applyStep(page,step,row);
          if (assertion) report.kontroller++;
          row.utfall = assertion ? "Godkänd kontroll" : "Åtgärd utförd";
          await page.waitForTimeout(120);
          await shot(i+1);
        } catch (err) {
          row.utfall="Fel";
          throw err;
        }
      }
    } catch (err) {
      logError(err.message);
      await shot(report.bilder.length).catch(() => logError("Kunde inte spara bilden vid felet."));
    }
    report.återståendeSteg=steps.length-report.steg.length;
    report.status = report.fel.length ? "Fel vid prov" :
      report.kontroller ? "Angivna kontroller godkända" : "Inga beteendekrav kontrollerades";
    const output = path.join(out,"rapport.json");
    await fs.writeFile(output,JSON.stringify(report,null,2)+"\n",{flag:"wx"});
    console.log(report.status + ". " + report.bilder.length + " bild(er). " + output);
    console.log("Granska bilderna och jämför med kraven. Mänskligt speltest bedöms separat.");
    return report;
  } finally {await browser.close();}
}

if (require.main === module) {
  const args=process.argv.slice(2);
  if (args.includes("--help")) console.log(usage);
  else if (args.length < 2 || args.length>3) {console.error(usage); process.exitCode=2;}
  else (async () => {
    const options = args[2]? JSON.parse((await fs.readFile(args[2],"utf8")).replace(/^\uFEFF/,"")) : {};
    const report = await execute(args[0],args[1],options);
    if (report.fel.length) process.exitCode=1;
  })().catch(error => {console.error(error.message);process.exitCode=2;});
}

module.exports={planFrom,execute};
