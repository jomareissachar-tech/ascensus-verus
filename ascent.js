
// ASCENSUS VERUS — THE TRUE ASCENT
// Architectural and philosophical engine

"use strict";

const ROMANS = ["I", "II", "III", "IV", "V"];
const NS = "http://www.w3.org/2000/svg";

const $ = id => document.getElementById(id);

let steps = [];
let onlineSnapshot = null;
let editorKey = "";
let savingOnline = false;
let nodes = [];
let progress = 0;
let editing = -1;
let travel = 0;
let slope = 0.6;
let sceneWidth = 1000;
let sceneHeight = 600;
let selected = null;

const fields = [
  "book", "kind", "proposition", "reference",
  "quotation", "reason", "commentary"
];

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g,
    c => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    }[c]));
}

function svgElement(tag, attributes = {}) {
  const element = document.createElementNS(NS, tag);
  Object.entries(attributes).forEach(([key, value]) => {
    element.setAttribute(key, value);
  });
  return element;
}


// LOAD PHILOSOPHICAL CONTENT

const DATABASE_URL =
  "https://script.google.com/macros/s/AKfycby2_LGwsek_II4ZYnoGl-Qjr2lRy5QgTjBhPazzRDzEKwYRZII6sETqyNj8X3xh9rzY/exec";

async function loadContent() {
  try {
    const response = await fetch(DATABASE_URL, {
      cache: "no-store",
      redirect: "follow"
    });

    if (!response.ok) {
      throw new Error("Database unavailable");
    }

    const data = await response.json();

    if (!Array.isArray(data)) {
      throw new Error("Invalid database response");
    }

    steps = data;
onlineSnapshot = JSON.stringify(data);
    console.log("Online database connected.");

  } catch (error) {
    console.error("Database connection failed:", error);

    try {
      const response = await fetch("propositions.json", {
        cache: "no-store"
      });

      steps = await response.json();

    } catch (error) {
      steps = [];
    }

    alert(
      "The online database could not be reached. " +
      "Displaying fallback content."
    );
  }

  renderAll();
}

// CLASSICAL ARCHITECTURE

function drawPillar(x, y, width, step, index, book, number) {
  const group = svgElement("g", {
    class: "pillar",
    tabindex: "0",
    role: "button",
    "aria-label": step.proposition
  });

  const height = Math.max(1000, travel * slope + sceneHeight);

  let flutes = "";

  for (let i = 1; i < 9; i++) {
    const fx = x + i * width / 9;
    flutes += `
      <path d="M${fx} ${y + 165} V${y + height}"
        stroke="#655f51"
        stroke-width="5"
        opacity=".25"/>
      <path d="M${fx + 4} ${y + 165} V${y + height}"
        stroke="#f0e5cc"
        stroke-width="2"
        opacity=".35"/>
    `;
  }

  group.innerHTML = `
    <rect x="${x + 5}" y="${y + 22}"
      width="${width - 10}" height="${height}"
      fill="url(#marble)" stroke="#817968"/>

    ${flutes}

    <rect x="${x}" y="${y + 12}"
      width="${width}" height="16"
      fill="url(#capital)" stroke="#827968"/>

    <rect x="${x - 2}" y="${y}"
      width="${width + 4}" height="12"
      fill="#d6cbb0" stroke="#948974"/>

    <path d="M${x + 7} ${y + 29}
      q12 24 24 0
      M${x + width - 31} ${y + 29}
      q12 24 24 0"
      fill="none" stroke="#817762" stroke-width="3"/>

    <rect class="inscription"
      x="${x + 12}" y="${y + 44}"
      width="${width - 24}" height="110"
      rx="2" fill="#d0c6af" stroke="#938873"/>

    <text x="${x + width / 2}" y="${y + 62}"
      text-anchor="middle" font-size="11"
      letter-spacing="2" fill="#76684e">
      ${ROMANS[book]}.${number}
    </text>

    <foreignObject x="${x + 21}" y="${y + 70}"
      width="${width - 42}" height="78">
      <div xmlns="http://www.w3.org/1999/xhtml"
        style="font-family:Georgia,serif;
        font-size:15px;line-height:1.25;
        text-align:center;color:#403a2e;
        overflow:hidden;max-height:78px;
        overflow-wrap:anywhere;">
        ${escapeHTML(step.proposition)}
      </div>
    </foreignObject>

    <text x="${x + width / 2}" y="${y - 12}"
      text-anchor="middle" font-size="15"
      font-style="italic" fill="#e9d7ad"
      stroke="#39372e" stroke-width=".5"
      paint-order="stroke">
      ∴ therefore
    </text>
  `;

  activate(group, () => openStep(index));
  $("pillars").appendChild(group);
}

function drawLanding(x, y, width, book) {
  const group = svgElement("g", {
    class: "landing",
    tabindex: "0",
    role: "button",
    "aria-label": "Book " + ROMANS[book] + " landing"
  });

  const height = Math.max(1000, travel * slope + sceneHeight);

  group.innerHTML = `
    <rect x="${x}" y="${y + 20}"
      width="${width}" height="${height}"
      fill="url(#marble)" stroke="#817968"/>

    <rect x="${x - 3}" y="${y}"
      width="${width + 6}" height="20"
      fill="url(#capital)" stroke="#827968"/>

    <rect class="inscription"
      x="${x + 15}" y="${y + 40}"
      width="${width - 30}" height="90"
      fill="#d7ccb2" stroke="#938873"/>

    <text x="${x + width / 2}" y="${y + 76}"
      text-anchor="middle" font-size="25"
      letter-spacing="3" fill="#514936">
      BOOK ${ROMANS[book]}
    </text>

    <text x="${x + width / 2}" y="${y + 103}"
      text-anchor="middle" font-size="11"
      letter-spacing="3" fill="#74654c">
      LANDING
    </text>

    <path d="M${x + 25} ${y + 145}V${y + height}
      M${x + width - 25} ${y + 145}V${y + height}"
      stroke="#817968" stroke-width="6"
      opacity=".4"/>
  `;

  activate(group, () => openLanding(book));
  $("pillars").appendChild(group);
}

function activate(element, action) {
  element.addEventListener("click", action);

  element.addEventListener("keydown", event => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      action();
    }
  });
}

// PRISON BARS

function drawPrison() {
  let bars = "";

  for (let x = 0; x < sceneWidth + 70; x += 70) {
    bars += `
      <rect x="${x}" y="0" width="16"
        height="${sceneHeight}" fill="url(#iron)"/>
    `;
  }

  bars += `
    <rect x="0" y="${sceneHeight * .27}"
      width="${sceneWidth}" height="15"
      fill="#20221f"/>
    <rect x="0" y="${sceneHeight * .75}"
      width="${sceneWidth}" height="15"
      fill="#20221f"/>
  `;

  $("bars").innerHTML = bars;
}

// CONSTRUCT THE COMPLETE STAIRCASE

function buildAscent() {
  const viewport = $("viewport");

  sceneWidth = Math.max(340, viewport.clientWidth);
  sceneHeight = Math.max(320, viewport.clientHeight);

  $("scene").setAttribute(
    "viewBox",
    `0 0 ${sceneWidth} ${sceneHeight}`
  );

  slope = sceneHeight / sceneWidth;

  $("background").setAttribute("width", sceneWidth);
  $("background").setAttribute("height", sceneHeight);

  drawPrison();

  const pillarWidth = Math.max(
    170, Math.min(260, sceneWidth / 4)
  );

  const landingWidth = pillarWidth * 1.5;

  let x = Math.min(190, sceneWidth * .28);
  let y = sceneHeight - x * slope;

  const startX = x;
  const startY = y;

  nodes = [];

  $("pillars").innerHTML = "";

  for (let b = 0; b < 5; b++) {
    const group = steps.map((step, index) => ({
      step, index
    })).filter(item => Number(item.step.book) === b + 1);

    group.forEach((item, j) => {
      nodes.push({
        type: "pillar",
        x, y,
        width: pillarWidth,
        step: item.step,
        index: item.index,
        book: b,
        number: j + 1
      });

      x += pillarWidth;
      y -= pillarWidth * slope;
    });

    nodes.push({
      type: "landing",
      x, y,
      width: landingWidth,
      book: b
    });

    x += landingWidth;
    y -= landingWidth * slope;
  }

  const crownX = x + 65;
  const crownY = y - 65;

  travel = Math.max(0, crownX - sceneWidth * .72);

  nodes.forEach(node => {
    if (node.type === "pillar") {
      drawPillar(
        node.x, node.y, node.width,
        node.step, node.index,
        node.book, node.number
      );
    } else {
      drawLanding(
        node.x, node.y, node.width, node.book
      );
    }
  });

  // Boethius at the foot of the ascent

  const portraitWidth = startX - 16;
  const portraitHeight = portraitWidth * 1.2;

  $("boethius").innerHTML = `
    <image href="images/boethius.png"
      x="8" y="${sceneHeight - portraitHeight - 35}"
      width="${portraitWidth}"
      height="${portraitHeight}"
      preserveAspectRatio="xMidYMax meet"/>
    <text x="${startX / 2}"
      y="${sceneHeight - 12}"
      text-anchor="middle"
      font-size="12" letter-spacing="3"
      fill="#d4cbb7">EXILIUM</text>
  `;

  // Crown at the summit

  $("crown").innerHTML = `
    <g transform="translate(${crownX} ${crownY})">
      <circle r="150" fill="url(#glory)"/>

      <path d="M-43 15
        L-55 -27 -25 -7 0 -47
        25 -7 55 -27 43 15Z"
        fill="#e3c16b" stroke="#a08037"
        stroke-width="2"/>

      <rect x="-43" y="15"
        width="86" height="12"
        fill="#d0ad53" stroke="#a08037"/>

      <circle cx="-55" cy="-27" r="5" fill="#f2d88c"/>
      <circle cx="0" cy="-47" r="5" fill="#f2d88c"/>
      <circle cx="55" cy="-27" r="5" fill="#f2d88c"/>

      <text y="58" text-anchor="middle"
        font-size="18" letter-spacing="5"
        fill="#80602c">PATRIA</text>
    </g>
  `;

  updateProgress(progress);
}

// DIAGONAL CAMERA MOVEMENT

function updateProgress(value) {
  progress = Math.max(0, Math.min(100, Number(value)));
  const k = progress / 100;
  const distance = travel * k;

  $("world").setAttribute(
    "transform",
    `translate(${-distance} ${distance * slope})`
  );

  const red = Math.round(48 + 194 * k);
  const green = Math.round(50 + 175 * k);
  const blue = Math.round(47 + 144 * k);

  $("background").setAttribute(
    "fill", `rgb(${red},${green},${blue})`
  );

  $("bars").setAttribute(
    "opacity", Math.pow(1 - k, 1.8)
  );

  $("progress").value = progress;
  $("percentage").textContent = Math.round(progress) + "%";

  const cameraCentre = distance + sceneWidth / 2;

  let current = nodes[0];

  for (const node of nodes) {
    if (node.x <= cameraCentre) current = node;
  }

  $("stage-label").textContent =
    progress < 2 ? "EXILIUM" :
    progress > 98 ? "PATRIA" :
    current ? "BOOK " + ROMANS[current.book] : "ASCENSUS";
}

// SCHOLARLY READING PANELS

function openStep(index) {
  selected = index;
  const step = steps[index];

  $("reading-panel").hidden = false;

  $("reading-panel").innerHTML = `
    <div class="reference">
      BOOK ${ROMANS[Number(step.book) - 1]}
      · ${escapeHTML(step.kind)}
    </div>

    <h2>${escapeHTML(step.proposition)}</h2>

    ${step.quotation ? `
      <blockquote>${escapeHTML(step.quotation)}</blockquote>
    ` : ""}

    <p><i>${escapeHTML(step.reference)}</i></p>

    <h3>Logical connection</h3>
    <p>${escapeHTML(step.reason) ||
      "Not yet supplied."}</p>

    <h3>Philosophical commentary</h3>
    <p>${escapeHTML(step.commentary) ||
      "Not yet supplied."}</p>

    <button id="close-reading">Close</button>
  `;

  $("close-reading").onclick = closeReading;
}

function openLanding(book) {
  const group = steps.filter(
    step => Number(step.book) === book + 1
  );

  $("reading-panel").hidden = false;

  $("reading-panel").innerHTML = `
    <div class="reference">BOOK ${ROMANS[book]}</div>
    <h2>Book ${ROMANS[book]} — Landing</h2>
    <p>${group.length} philosophical propositions.</p>
    <ol>
      ${group.map(step =>
        `<li>${escapeHTML(step.proposition)}</li>`
      ).join("")}
    </ol>
    <button id="close-reading">Close</button>
  `;

  $("close-reading").onclick = closeReading;
}

function closeReading() {
  $("reading-panel").hidden = true;
  selected = null;
}

// CONVENTIONAL ARGUMENT VIEW

function renderArgument() {
  let html = "";

  ROMANS.forEach((roman, b) => {
    html += `<h2 class="book-heading">BOOK ${roman}</h2>`;

    const group = steps.filter(
      step => Number(step.book) === b + 1
    );

    group.forEach((step, j) => {
      html += `
        <p class="therefore">∴ therefore</p>
        <article class="argument-entry">
          <div class="reference">
            ${roman}.${j + 1} · ${escapeHTML(step.kind)}
          </div>
          <h3>${escapeHTML(step.proposition)}</h3>
          ${step.quotation ? `
            <blockquote>${escapeHTML(step.quotation)}</blockquote>
          ` : ""}
          <p><i>${escapeHTML(step.reference)}</i></p>
          <p>${escapeHTML(step.reason)}</p>
          <p>${escapeHTML(step.commentary)}</p>
        </article>
      `;
    });
  });

  $("argument-list").innerHTML = html;
}

// THE SCRIPTORIUM

function renderEditor() {
  $("editor-list").innerHTML = steps.map((step, index) => `
    <div class="editor-entry">
      <div class="reference">
        BOOK ${ROMANS[Number(step.book) - 1]}
      </div>
      <p>${escapeHTML(step.proposition)}</p>
      <div class="actions">
        <button onclick="editStep(${index})">Edit</button>
        <button onclick="moveStep(${index}, -1)">Earlier</button>
        <button onclick="moveStep(${index}, 1)">Later</button>
        <button onclick="deleteStep(${index})">Delete</button>
      </div>
    </div>
  `).join("");
}

function saveStep() {
  const step = {};

  fields.forEach(field => {
    step[field] = $(field).value.trim();
  });

  if (!step.proposition) {
    alert("Please enter a proposition.");
    return;
  }

  if (editing < 0) steps.push(step);
  else steps[editing] = step;

  clearEditor();
  saveDraft();
}

function editStep(index) {
  editing = index;

  fields.forEach(field => {
    $(field).value = steps[index][field] || "";
  });

  $("proposition").focus();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function clearEditor() {
  editing = -1;

  fields.slice(2).forEach(field => {
    $(field).value = "";
  });
}

function deleteStep(index) {
  if (!confirm("Delete this proposition?")) return;

  steps.splice(index, 1);
  clearEditor();
  saveDraft();
}

function moveStep(index, direction) {
  let target = index + direction;

  while (
    target >= 0 && target < steps.length &&
    String(steps[target].book) !== String(steps[index].book)
  ) {
    target += direction;
  }

  if (target < 0 || target >= steps.length) return;

  [steps[index], steps[target]] =
    [steps[target], steps[index]];

  clearEditor();
  saveDraft();
}


async function saveDraft() {
  renderAll();

  if (onlineSnapshot === null) {
    alert("Database unavailable. Export your work before leaving.");
    return;
  }

  if (savingOnline) {
    alert("A save is already in progress. Please wait.");
    return;
  }

  if (!editorKey) {
    editorKey = prompt(
      "Enter your private editor key to save online:"
    ) || "";
  }

  if (!editorKey) {
    alert("Not saved online. Export your work or retry.");
    return;
  }

  savingOnline = true;

  const submitted = JSON.stringify(steps);

  try {
    const response = await fetch(DATABASE_URL, {
      method: "POST",
      headers: {
        "Content-Type": "text/plain"
      },
      body: JSON.stringify({
        key: editorKey,
        previous: onlineSnapshot,
        steps: JSON.parse(submitted)
      })
    });

    const result = await response.json();

    if (!result.ok) {
      editorKey = "";
      throw new Error(result.error);
    }

    onlineSnapshot = JSON.stringify(result.steps);

    if (JSON.stringify(steps) !== submitted) {
      alert("Earlier changes saved. Newer changes remain unsaved. Please save again.");
    } else {
      steps = result.steps;
      renderAll();
      alert("Successfully saved to the online database.");
    }

  } catch (error) {
    editorKey = "";

    alert(
      "Online saving could not be confirmed: " +
      error.message +
      "\nExport your work before refreshing."
    );

  } finally {
    savingOnline = false;
  }
}

// PROJECT EXPORT AND IMPORT

function exportData() {
  const file = new Blob(
    [JSON.stringify(steps, null, 2)],
    { type: "application/json" }
  );

  const url = URL.createObjectURL(file);
  const link = document.createElement("a");

  link.href = url;
  link.download = "propositions.json";
  link.click();

  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function importData(event) {
  try {
    const data = JSON.parse(
      await event.target.files[0].text()
    );

    if (!Array.isArray(data) || !data.every(step =>
      step &&
      typeof step.proposition === "string" &&
      ["1", "2", "3", "4", "5"].includes(String(step.book))
    )) {
      throw new Error("Invalid project");
    }

    if (confirm("Replace the current propositions?")) {
      steps = data;
      clearEditor();
      saveDraft();
    }
  } catch (error) {
    alert("Unable to import the project.");
  }

  event.target.value = "";
}

// NAVIGATION

function showPage(page) {
  ["ascent", "argument", "scriptorium"].forEach(name => {
    $(name).hidden = name !== page;

    const button = $("nav-" + name);

    if (button) {
      button.classList.toggle("active", name === page);
    }
  });

  if (page === "ascent") buildAscent();

  window.scrollTo(0, 0);
}

function renderAll() {
  if (!$("ascent").hidden) buildAscent();
  renderArgument();
  renderEditor();
}

// INITIALISE THE WEBSITE

document.addEventListener("DOMContentLoaded", () => {
  $("progress").addEventListener("input", event => {
    updateProgress(event.target.value);
  });

  $("ascend-button").onclick = () => {
    updateProgress(progress + 3);
  };

  $("descend-button").onclick = () => {
    updateProgress(progress - 3);
  };

  $("viewport").addEventListener("wheel", event => {
    event.preventDefault();

    const delta = event.deltaMode === 1
      ? event.deltaY * 16 : event.deltaY;

    updateProgress(
      progress - delta * 100 / Math.max(travel, 1)
    );
  }, { passive: false });

  let touchStart = null;

  $("viewport").addEventListener("touchstart", event => {
    touchStart = event.touches[0].clientY;
  }, { passive: true });

  $("viewport").addEventListener("touchmove", event => {
    if (touchStart === null) return;

    event.preventDefault();

    const current = event.touches[0].clientY;
    const delta = current - touchStart;

    updateProgress(
      progress + delta * 100 / Math.max(travel, 1)
    );

    touchStart = current;
  }, { passive: false });

  $("viewport").addEventListener("touchend", () => {
    touchStart = null;
  });

  document.addEventListener("keydown", event => {
    if ($("ascent").hidden) return;

    if (["INPUT", "TEXTAREA", "SELECT", "BUTTON"]
      .includes(event.target.tagName)) return;

    if (event.key === "ArrowUp" ||
        event.key === "ArrowRight") {
      event.preventDefault();
      updateProgress(progress + 2);
    }

    if (event.key === "ArrowDown" ||
        event.key === "ArrowLeft") {
      event.preventDefault();
      updateProgress(progress - 2);
    }
  });

  window.addEventListener("resize", () => {
    if (!$("ascent").hidden) buildAscent();
  });

  loadContent();
});
