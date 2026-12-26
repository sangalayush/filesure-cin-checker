import { checkLines } from "./checker.js";

const byId = (id) => document.getElementById(id);
const input = byId("identifiers");
const results = byId("results");
const summary = byId("result-summary");
const message = byId("form-message");
const sample = "L17110MH1973PLC019786\nU74999KA2021PTC123456\nAAA-1234\nU74999ZZ2021PTC123456";
const icon = (name) => {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("class", "icon");
  svg.setAttribute("aria-hidden", "true");
  const use = document.createElementNS("http://www.w3.org/2000/svg", "use");
  use.setAttribute("href", "#" + name);
  svg.append(use);
  return svg;
};
function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}
function syncEditor() {
  const lines = input.value.split(/\r?\n/);
  byId("line-numbers").textContent = lines.map((_, i) => i + 1).join("\n");
  const count = lines.filter((line) => line.trim()).length;
  byId("line-count").textContent = count + (count === 1 ? " entry" : " entries");
  message.hidden = true;
}
function cell(label, text, className = "") {
  const node = element("div", "cell " + className);
  node.dataset.label = label;
  node.append(element("span", "cell-label", label), element("span", "cell-value", text ?? "—"));
  return node;
}
function showEmpty() {
  summary.replaceChildren();
  results.replaceChildren();
  const box = element("div", "empty-state");
  box.append(icon("file"), element("strong", "", "No results yet"),
    element("p", "", "Enter identifiers above and select Check identifiers."));
  results.append(box);
}
function render(items) {
  if (!items.length) return showEmpty();
  const valid = items.filter((item) => item.valid).length;
  summary.replaceChildren(
    element("span", "summary-total", items.length + " checked"),
    element("span", "pill good", valid + " valid"),
    element("span", "pill bad", (items.length - valid) + " invalid")
  );
  const table = element("div", "result-table");
  const head = element("div", "table-head");
  for (const label of ["Identifier", "Format", "Entity", "State", "Year", "Type", "Listing"]) {
    head.append(element("span", "", label));
  }
  table.append(head);
  for (const item of items) {
    const row = element("div", "result-row" + (item.valid ? "" : " invalid-row"));
    const id = cell("Identifier", item.value, "identifier-cell");
    const status = cell("Format", "", "status-cell");
    const badge = element("span", "pill " + (item.valid ? "good" : "bad"));
    badge.append(icon(item.valid ? "check" : "alert"), document.createTextNode(item.valid ? "Valid" : "Invalid"));
    status.querySelector(".cell-value").replaceWith(badge);
    row.append(id, status);
    if (item.valid) {
      row.append(cell("Entity", item.kind), cell("State", item.state), cell("Year", item.year),
        cell("Type", item.type), cell("Listing", item.listing));
    } else {
      const error = element("div", "error-detail");
      error.append(element("span", "cell-label", "Issue"), document.createTextNode("Line " + item.line + " · " + item.error));
      row.append(error);
    }
    table.append(row);
  }
  results.replaceChildren(table);
}
function runCheck() {
  if (input.value.length > 100000) {
    message.textContent = "Please check up to 100,000 characters at a time.";
    message.hidden = false;
    return;
  }
  const items = checkLines(input.value);
  if (!items.length) {
    message.textContent = "Paste at least one CIN or LLPIN to check.";
    message.hidden = false;
    showEmpty();
    input.focus();
    return;
  }
  if (items.length > 1000) {
    message.textContent = "Please check up to 1,000 identifiers at a time.";
    message.hidden = false;
    return;
  }
  message.hidden = true;
  render(items);
}
byId("check-form").addEventListener("submit", (event) => { event.preventDefault(); runCheck(); });
input.addEventListener("input", syncEditor);
input.addEventListener("scroll", () => { byId("line-numbers").scrollTop = input.scrollTop; });
input.addEventListener("keydown", (event) => {
  if ((event.ctrlKey || event.metaKey) && event.key === "Enter") { event.preventDefault(); runCheck(); }
});
byId("load-sample").addEventListener("click", () => { input.value = sample; syncEditor(); runCheck(); });
byId("clear").addEventListener("click", () => { input.value = ""; syncEditor(); showEmpty(); input.focus(); });
const dialog = byId("guide-dialog");
for (const id of ["open-guide", "open-guide-side"]) byId(id).addEventListener("click", () => dialog.showModal());
byId("close-guide").addEventListener("click", () => dialog.close());
dialog.addEventListener("click", (event) => { if (event.target === dialog) dialog.close(); });
input.value = sample;
syncEditor();
runCheck();
