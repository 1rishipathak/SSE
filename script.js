const myForm = document.getElementById("resume-form");
const paper = document.getElementById("resume");
const fontPick = document.getElementById("font-select");
const sizePick = document.getElementById("size-select");

const topFields = ["fullname", "job-title", "email", "phone", "location", "website", "summary"];
let pickedTemp = "temp1";

function clean(txt) {
  if (!txt) { return ""; }
  return txt.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function glue(bits, gap) {
  const keep = [];
  for (let i = 0; i < bits.length; i++) {
    if (bits[i]) { keep.push(clean(bits[i])); }
  }
  return keep.join(gap || "  |  ");
}

function sectionHTML(head, inside) {
  if (!inside) { return ""; }
  return '<div class="r-section"><h2>' + head + "</h2>" + inside + "</div>";
}

function newBox(where, inside) {
  const box = document.createElement("div");
  box.className = "entrybox";
  box.innerHTML = inside + '<button type="button" class="delbtn">Remove</button>';
  box.querySelector(".delbtn").addEventListener("click", function () {
    box.remove();
    refresh();
  });
  document.getElementById(where).appendChild(box);
}

function addEdu(d) {
  d = d || {};
  newBox("education-list", `
    <input data-field="school" placeholder="Delhi Technological University" value="${clean(d.school)}">
    <input data-field="degree" placeholder="B.Tech IT" value="${clean(d.degree)}">
    <input data-field="year" placeholder="2026 - 2030" value="${clean(d.year)}">
    <input data-field="score" placeholder="9.1 CGPA" value="${clean(d.score)}">`);
}

function addSkill(d) {
  d = d || {};
  newBox("skills-list", `<input data-field="name" placeholder="C++" value="${clean(d.name)}">`);
}

function addProj(d) {
  d = d || {};
  newBox("projects-list", `
    <input data-field="name" placeholder="Resume Builder" value="${clean(d.name)}">
    <input data-field="tech" placeholder="HTML, CSS, JavaScript" value="${clean(d.tech)}">
    <input data-field="link" placeholder="github link" value="${clean(d.link)}">
    <textarea data-field="description" rows="3" placeholder="what the project does">${clean(d.description)}</textarea>`);
}

function addWork(d) {
  d = d || {};
  newBox("experience-list", `
    <input data-field="company" placeholder="company name" value="${clean(d.company)}">
    <input data-field="role" placeholder="your role there" value="${clean(d.role)}">
    <input data-field="duration" placeholder="Jun 2026 - Aug 2026" value="${clean(d.duration)}">
    <textarea data-field="description" rows="3" placeholder="what you did there">${clean(d.description)}</textarea>`);
}

function readBoxes(where, names) {
  const boxes = document.getElementById(where).querySelectorAll(".entrybox");
  const list = [];
  for (let i = 0; i < boxes.length; i++) {
    const one = {};
    for (let j = 0; j < names.length; j++) {
      one[names[j]] = boxes[i].querySelector('[data-field="' + names[j] + '"]').value.trim();
    }
    list.push(one);
  }
  return list;
}

function grabAll() {
  const info = {};
  for (let i = 0; i < topFields.length; i++) {
    info[topFields[i]] = document.getElementById(topFields[i]).value.trim();
  }
  info.school = readBoxes("education-list", ["school", "degree", "year", "score"]);
  info.skills = readBoxes("skills-list", ["name"]);
  info.projects = readBoxes("projects-list", ["name", "tech", "link", "description"]);
  info.work = readBoxes("experience-list", ["company", "role", "duration", "description"]);
  info.temp = pickedTemp;
  info.font = fontPick.value;
  info.size = sizePick.value;
  return info;
}

function makeHTML(info) {
  let out = '<div class="r-head"><h1 class="r-name">' + clean(info.fullname || "Your Name") + "</h1>";
  if (info["job-title"]) { out += '<p class="r-role">' + clean(info["job-title"]) + "</p>"; }

  const contactLine = glue([info.email, info.phone, info.location, info.website]);
  if (contactLine) { out += '<p class="r-contact">' + contactLine + "</p>"; }
  out += "</div>";

  if (info.summary) { out += sectionHTML("Summary", "<p>" + clean(info.summary) + "</p>"); }

  let eduHTML = "";
  for (let i = 0; i < info.school.length; i++) {
    const e = info.school[i];
    eduHTML += '<div class="r-item"><div class="r-item-top">' + clean(e.school) +
               '</div><div class="r-item-sub">' + glue([e.degree, e.year, e.score]) + "</div></div>";
  }
  out += sectionHTML("Education", eduHTML);

  let skillHTML = "";
  for (let i = 0; i < info.skills.length; i++) {
    skillHTML += "<li>" + clean(info.skills[i].name) + "</li>";
  }
  if (skillHTML) { out += sectionHTML("Skills", '<ul class="r-skills">' + skillHTML + "</ul>"); }

  let projHTML = "";
  for (let i = 0; i < info.projects.length; i++) {
    const p = info.projects[i];
    projHTML += '<div class="r-item"><div class="r-item-top">' + clean(p.name) +
                '</div><div class="r-item-sub">' + glue([p.tech, p.link]) + "</div>" +
                (p.description ? "<p>" + clean(p.description) + "</p>" : "") + "</div>";
  }
  out += sectionHTML("Projects", projHTML);

  let workHTML = "";
  for (let i = 0; i < info.work.length; i++) {
    const w = info.work[i];
    workHTML += '<div class="r-item"><div class="r-item-top">' + glue([w.role, w.company], "  -  ") +
                '</div><div class="r-item-sub">' + clean(w.duration) + "</div>" +
                (w.description ? "<p>" + clean(w.description) + "</p>" : "") + "</div>";
  }
  out += sectionHTML("Experience", workHTML);

  return out;
}

function refresh() {
  const info = grabAll();
  paper.innerHTML = makeHTML(info);
  localStorage.setItem("myResume", JSON.stringify(info));
}

function pickTemp(which) {
  pickedTemp = which;
  paper.className = "resume " + which;
  const btns = document.querySelectorAll(".tempbtn");
  for (let i = 0; i < btns.length; i++) {
    btns[i].classList.toggle("chosen", btns[i].dataset.temp === which);
  }
}

function cssVar(which, val) {
  document.documentElement.style.setProperty(which, val);
}

function refill(list, maker) {
  list = list || [];
  for (let i = 0; i < list.length; i++) { maker(list[i]); }
}

function loadOld() {
  const old = localStorage.getItem("myResume");
  if (!old) { return false; }
  const info = JSON.parse(old);

  for (let i = 0; i < topFields.length; i++) {
    document.getElementById(topFields[i]).value = info[topFields[i]] || "";
  }
  refill(info.school, addEdu);
  refill(info.skills, addSkill);
  refill(info.projects, addProj);
  refill(info.work, addWork);

  pickTemp(info.temp || "temp1");
  if (info.font) { fontPick.value = info.font; cssVar("--resume-font", info.font); }
  if (info.size) { sizePick.value = info.size; cssVar("--resume-size", info.size); }
  return true;
}

myForm.addEventListener("input", refresh);

document.getElementById("add-education").addEventListener("click", function () { addEdu(); refresh(); });
document.getElementById("add-skill").addEventListener("click", function () { addSkill(); refresh(); });
document.getElementById("add-project").addEventListener("click", function () { addProj(); refresh(); });
document.getElementById("add-experience").addEventListener("click", function () { addWork(); refresh(); });

const tempBtns = document.querySelectorAll(".tempbtn");
for (let i = 0; i < tempBtns.length; i++) {
  tempBtns[i].addEventListener("click", function () {
    pickTemp(tempBtns[i].dataset.temp);
    refresh();
  });
}

fontPick.addEventListener("change", function () { cssVar("--resume-font", fontPick.value); refresh(); });
sizePick.addEventListener("change", function () { cssVar("--resume-size", sizePick.value); refresh(); });

document.getElementById("print-btn").addEventListener("click", function () { window.print(); });

document.getElementById("clear-btn").addEventListener("click", function () {
  if (confirm("Clear everything and start again?")) {
    localStorage.removeItem("myResume");
    location.reload();
  }
});

if (!loadOld()) {
  addEdu();
  addSkill();
  addProj();
  addWork();
}

refresh();
