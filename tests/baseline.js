// baseline.json: engine.js, data/, tools/ md5-ləri və index.html-dəki bütün ID-lər.
// İşə salma: node tests/baseline.js write | check
const fs = require("fs"), path = require("path"), crypto = require("crypto");
const ROOT = path.join(__dirname, ".."), OUT = path.join(__dirname, "baseline.json");
const md5 = p => crypto.createHash("md5").update(fs.readFileSync(p)).digest("hex");
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.name === "__pycache__" ? [] : e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
function snapshot() {
  const files = {};
  for (const p of ["engine.js", ...walk(path.join(ROOT, "data")).map(p => path.relative(ROOT, p)), ...walk(path.join(ROOT, "tools")).map(p => path.relative(ROOT, p))].sort())
    files[p.split(path.sep).join("/")] = md5(path.join(ROOT, p));
  const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
  const ids = [...new Set([...html.matchAll(/\bid="([^"$]+)"/g)].map(m => m[1]))].sort();
  return { files, ids };
}
if (process.argv[2] === "write") { fs.writeFileSync(OUT, JSON.stringify({ created: new Date().toISOString(), ...snapshot() }, null, 1)); console.log("baseline.json yazıldı"); }
else {
  const b = JSON.parse(fs.readFileSync(OUT, "utf8")), s = snapshot();
  const fd = [...new Set([...Object.keys(b.files), ...Object.keys(s.files)])].filter(k => b.files[k] !== s.files[k]);
  const missing = b.ids.filter(i => !s.ids.includes(i)), added = s.ids.filter(i => !b.ids.includes(i));
  const res = { files_changed: fd, ids_missing: missing, ids_added: added, n_files: Object.keys(s.files).length, n_ids: s.ids.length, ok: !fd.length && !missing.length && !added.length };
  console.log(JSON.stringify(res)); process.exit(res.ok ? 0 : 1);
}
