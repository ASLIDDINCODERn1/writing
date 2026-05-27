const MAX_WORDS = 150;

const els = {
  themeToggle: document.querySelector("#themeToggle"),
  settingsToggle: document.querySelector("#settingsToggle"),
  downloadToggle: document.querySelector("#downloadToggle"),
  settingsMenu: document.querySelector("#settingsMenu"),
  downloadMenu: document.querySelector("#downloadMenu"),
  imageInput: document.querySelector("#imageInput"),
  dropzone: document.querySelector("#dropzone"),
  imagePreview: document.querySelector("#imagePreview"),
  removeImage: document.querySelector("#removeImage"),
  fontSelect: document.querySelector("#fontSelect"),
  sizeRange: document.querySelector("#sizeRange"),
  sizeValue: document.querySelector("#sizeValue"),
  titleInput: document.querySelector("#titleInput"),
  writer: document.querySelector("#writer"),
  wordCount: document.querySelector("#wordCount"),
  saveStatus: document.querySelector("#saveStatus"),
  statusRow: document.querySelector(".status-row"),
  exportSurface: document.querySelector("#exportSurface"),
  exportImage: document.querySelector("#exportImage"),
  exportText: document.querySelector("#exportText"),
  exportTitle: document.querySelector("#exportTitle"),
  exportBody: document.querySelector("#exportBody"),
};

const defaultState = {
  theme: "light",
  title: "",
  text: "",
  image: "",
  font: "'Inter', system-ui, sans-serif",
  size: 20,
};

let appState = loadState();

const iconPaths = {
  sun: '<circle cx="12" cy="12" r="4"></circle><path d="M12 2v2"></path><path d="M12 20v2"></path><path d="m4.93 4.93 1.41 1.41"></path><path d="m17.66 17.66 1.41 1.41"></path><path d="M2 12h2"></path><path d="M20 12h2"></path><path d="m6.34 17.66-1.41 1.41"></path><path d="m19.07 4.93-1.41 1.41"></path>',
  moon: '<path d="M20.9 13.5A8.5 8.5 0 0 1 10.5 3.1 7 7 0 1 0 20.9 13.5Z"></path>',
  download: '<path d="M12 3v12"></path><path d="m7 10 5 5 5-5"></path><path d="M5 21h14"></path>',
  "image-plus": '<path d="M16 5h6"></path><path d="M19 2v6"></path><path d="M21 11.5V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7.5"></path><circle cx="9" cy="9" r="2"></circle><path d="m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21"></path>',
  settings: '<path d="M12.2 2h-.4l-1 3a7 7 0 0 0-1.6.7L6.2 4.4l-.3.3-2 3.5.2.3 2.2.8a7 7 0 0 0 0 1.4l-2.2.8-.2.3 2 3.5.3.3 3-1.3a7 7 0 0 0 1.6.7l1 3h.4l1-3a7 7 0 0 0 1.6-.7l3 1.3.3-.3 2-3.5-.2-.3-2.2-.8a7 7 0 0 0 0-1.4l2.2-.8.2-.3-2-3.5-.3-.3-3 1.3a7 7 0 0 0-1.6-.7Z"></path><circle cx="12" cy="12" r="3"></circle>',
  sparkles: '<path d="m12 3-1.9 5.1L5 10l5.1 1.9L12 17l1.9-5.1L19 10l-5.1-1.9Z"></path><path d="M5 3v4"></path><path d="M3 5h4"></path><path d="M19 17v4"></path><path d="M17 19h4"></path>',
  "trash-2": '<path d="M3 6h18"></path><path d="M8 6V4h8v2"></path><path d="M19 6l-1 14H6L5 6"></path><path d="M10 11v5"></path><path d="M14 11v5"></path>',
};

function loadState() {
  try {
    return { ...defaultState, ...JSON.parse(localStorage.getItem("writingStudio") || "{}") };
  } catch {
    return { ...defaultState };
  }
}

function saveState(message = "Saved") {
  localStorage.setItem("writingStudio", JSON.stringify(appState));
  els.saveStatus.textContent = message;
  window.clearTimeout(saveState.timer);
  saveState.timer = window.setTimeout(() => {
    els.saveStatus.textContent = "Ready";
  }, 1300);
}

function init() {
  document.documentElement.dataset.theme = appState.theme;
  els.titleInput.value = appState.title;
  els.writer.value = appState.text;
  els.fontSelect.value = appState.font;
  els.sizeRange.value = appState.size;
  updateThemeIcon();
  updateImagePreview();
  updateTypography();
  autoResizeWriter();
  updateWordCount();
  updateExportSurface();
  bindEvents();
  renderIcons();
}

function bindEvents() {
  els.themeToggle.addEventListener("click", toggleTheme);
  els.settingsToggle.addEventListener("click", () => toggleMenu("settings"));
  els.downloadToggle.addEventListener("click", () => toggleMenu("download"));
  els.imageInput.addEventListener("change", (event) => handleImageFile(event.target.files?.[0]));
  els.removeImage.addEventListener("click", removeImage);
  els.fontSelect.addEventListener("change", updateFont);
  els.sizeRange.addEventListener("input", updateSize);
  els.titleInput.addEventListener("input", updateTitle);
  els.writer.addEventListener("input", updateWriting);

  document.querySelectorAll("[data-download]").forEach((button) => {
    button.addEventListener("click", () => {
      closeMenus();
      download(button.dataset.download);
    });
  });

  document.addEventListener("click", (event) => {
    if (!event.target.closest(".menu-wrap")) closeMenus();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMenus();
  });

  ["dragenter", "dragover"].forEach((eventName) => {
    els.dropzone.addEventListener(eventName, (event) => {
      event.preventDefault();
      els.dropzone.classList.add("is-dragging");
    });
  });

  ["dragleave", "drop"].forEach((eventName) => {
    els.dropzone.addEventListener(eventName, (event) => {
      event.preventDefault();
      els.dropzone.classList.remove("is-dragging");
    });
  });

  els.dropzone.addEventListener("drop", (event) => {
    handleImageFile(event.dataTransfer.files?.[0]);
  });
}

function toggleMenu(menu) {
  const isSettings = menu === "settings";
  const targetWrap = (isSettings ? els.settingsToggle : els.downloadToggle).closest(".menu-wrap");
  const otherWrap = (isSettings ? els.downloadToggle : els.settingsToggle).closest(".menu-wrap");
  const willOpen = !targetWrap.classList.contains("is-open");

  otherWrap.classList.remove("is-open");
  targetWrap.classList.toggle("is-open", willOpen);
  els.settingsToggle.setAttribute("aria-expanded", String(isSettings && willOpen));
  els.downloadToggle.setAttribute("aria-expanded", String(!isSettings && willOpen));
}

function closeMenus() {
  els.settingsToggle.closest(".menu-wrap").classList.remove("is-open");
  els.downloadToggle.closest(".menu-wrap").classList.remove("is-open");
  els.settingsToggle.setAttribute("aria-expanded", "false");
  els.downloadToggle.setAttribute("aria-expanded", "false");
}

function toggleTheme() {
  appState.theme = appState.theme === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = appState.theme;
  updateThemeIcon();
  updateExportSurface();
  saveState("Theme saved");
}

function updateThemeIcon() {
  els.themeToggle.innerHTML = `<i data-lucide="${appState.theme === "dark" ? "moon" : "sun"}"></i>`;
  els.themeToggle.setAttribute("aria-label", `Switch to ${appState.theme === "dark" ? "light" : "dark"} theme`);
  renderIcons();
}

function updateFont() {
  appState.font = els.fontSelect.value;
  updateTypography();
  updateExportSurface();
  saveState("Font saved");
}

function updateSize() {
  appState.size = Number(els.sizeRange.value);
  updateTypography();
  updateExportSurface();
  saveState("Size saved");
}

function updateTypography() {
  els.writer.style.fontFamily = appState.font;
  els.writer.style.fontSize = `${appState.size}px`;
  els.sizeValue.textContent = `${appState.size}px`;
  autoResizeWriter();
}

function updateTitle() {
  appState.title = els.titleInput.value;
  updateExportSurface();
  saveState();
}

function updateWriting() {
  appState.text = els.writer.value;
  autoResizeWriter();
  updateWordCount();
  updateExportSurface();
  saveState();
}

function autoResizeWriter() {
  els.writer.style.height = "auto";
  els.writer.style.height = `${Math.max(520, els.writer.scrollHeight)}px`;
}

function countWords(value) {
  return value.trim() ? value.trim().split(/\s+/).length : 0;
}

function updateWordCount() {
  const count = countWords(els.writer.value);
  const remaining = MAX_WORDS - count;
  els.wordCount.textContent =
    remaining > 0 ? `${count} / ${MAX_WORDS} words - ${remaining} left to download` : `${count} / ${MAX_WORDS} words - Download unlocked`;
  els.statusRow.classList.toggle("limit-hit", count >= MAX_WORDS);
  updateDownloadLock(count);
}

function updateDownloadLock(count = countWords(els.writer.value)) {
  const canDownload = count >= MAX_WORDS;
  els.downloadToggle.disabled = !canDownload;
  els.downloadToggle.title = canDownload ? "Download your writing" : `Write ${MAX_WORDS - count} more words to download`;
  els.downloadToggle.setAttribute("aria-label", canDownload ? "Open downloads" : `Download locked until ${MAX_WORDS} words`);
  document.querySelectorAll("[data-download]").forEach((button) => {
    button.disabled = !canDownload;
    button.title = canDownload ? "" : `Write ${MAX_WORDS - count} more words to download`;
  });
  if (!canDownload) closeMenus();
}

function flashStatus(message) {
  els.saveStatus.textContent = message;
  window.clearTimeout(flashStatus.timer);
  flashStatus.timer = window.setTimeout(() => {
    els.saveStatus.textContent = "Ready";
  }, 1400);
}

function handleImageFile(file) {
  if (!file || !file.type.startsWith("image/")) return;
  const reader = new FileReader();
  reader.onload = () => {
    appState.image = reader.result;
    updateImagePreview();
    updateExportSurface();
    saveState("Image saved");
  };
  reader.readAsDataURL(file);
}

function updateImagePreview() {
  if (!appState.image) {
    els.imagePreview.innerHTML = `
      <div class="empty-preview">
        <i data-lucide="sparkles"></i>
        <p>Your image will fill this side of the document.</p>
      </div>
    `;
    renderIcons();
    return;
  }

  const img = document.createElement("img");
  img.src = appState.image;
  img.alt = "Uploaded writing reference";
  els.imagePreview.replaceChildren(img);
}

function renderIcons() {
  document.querySelectorAll("i[data-lucide]").forEach((icon) => {
    const name = icon.dataset.lucide;
    const path = iconPaths[name];
    if (!path) return;
    icon.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">${path}</svg>`;
  });
}

function removeImage() {
  appState.image = "";
  els.imageInput.value = "";
  updateImagePreview();
  updateExportSurface();
  saveState("Image removed");
}

function updateExportSurface() {
  const title = appState.title.trim() || "Untitled";
  const text = appState.text.trim() || "Your writing will appear here.";
  els.exportTitle.textContent = title;
  els.exportBody.textContent = text;
  els.exportText.style.fontFamily = appState.font;
  els.exportBody.style.fontSize = `${Math.max(20, appState.size + 4)}px`;
  els.exportSurface.dataset.theme = appState.theme;

  if (appState.image) {
    els.exportImage.style.backgroundImage = `url("${appState.image}")`;
  } else {
    els.exportImage.style.backgroundImage =
      "linear-gradient(135deg, rgba(14,124,112,.22), rgba(206,92,70,.22))";
  }
}

async function download(type) {
  const count = countWords(appState.text);
  if (count < MAX_WORDS) {
    closeMenus();
    flashStatus(`Write ${MAX_WORDS - count} more words first`);
    return;
  }

  updateExportSurface();
  try {
    if (type === "txt") downloadText();
    if (type === "png") await downloadPng();
    if (type === "pdf") await downloadPdf();
    if (type === "docx") await downloadDocx();
    flashStatus(`${type.toUpperCase()} downloaded`);
  } catch (error) {
    console.error(error);
    flashStatus("Download failed");
    alert("That download could not be created. Please check your connection and try again.");
  }
}

function filename(extension) {
  const base = (appState.title || "writing-studio")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
  return `${base || "writing-studio"}.${extension}`;
}

function saveBlob(blob, name) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function canvasBlob(canvas, type, quality) {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error("Canvas export failed"));
    }, type, quality);
  });
}

function exportWordCountLabel() {
  return `Word count: ${countWords(appState.text)} words`;
}

function downloadText() {
  const content = `${appState.title.trim() || "Untitled"}\n\n${appState.text.trim()}\n\n${exportWordCountLabel()}`;
  saveBlob(new Blob([content], { type: "text/plain;charset=utf-8" }), filename("txt"));
}

async function downloadPng() {
  const canvas = await renderExportCanvas(2);
  const blob = await canvasBlob(canvas, "image/png");
  saveBlob(blob, filename("png"));
}

async function downloadPdf() {
  const canvas = await renderExportCanvas(2);
  const pdfBytes = await createPdfFromCanvas(canvas, getExportMode());
  saveBlob(new Blob([pdfBytes], { type: "application/pdf" }), filename("pdf"));
}

async function downloadDocx() {
  const title = appState.title.trim() || "Untitled";
  const body = appState.text.trim() || "";
  const image = appState.image ? await imageAsPng(appState.image) : null;
  const mode = getExportMode();
  const files = [
    { name: "[Content_Types].xml", data: textBytes(contentTypesXml(Boolean(image))) },
    { name: "_rels/.rels", data: textBytes(rootRelsXml()) },
    { name: "docProps/core.xml", data: textBytes(coreXml(title)) },
    { name: "word/document.xml", data: textBytes(documentXml(title, body, image, mode)) },
  ];
  if (image) {
    files.push({ name: "word/_rels/document.xml.rels", data: textBytes(documentRelsXml()) });
    files.push({ name: "word/media/image1.png", data: base64Bytes(image.bytes) });
  }
  saveBlob(
    new Blob([createZip(files)], {
      type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    }),
    filename("docx"),
  );
}

function getExportMode() {
  return window.matchMedia("(max-width: 760px)").matches ? "mobile" : "desktop";
}

function getExportLayout() {
  const mobile = getExportMode() === "mobile";
  if (mobile) {
    return {
      mode: "mobile",
      width: 900,
      minHeight: 1500,
      margin: 44,
      image: { x: 44, y: 44, width: 812, height: 570, padding: 18 },
      text: { x: 72, y: 690, width: 756 },
      titleSize: 48,
      bodySize: Math.max(26, appState.size + 6),
      titleLineHeight: 58,
      bodyLineHeight: Math.max(26, appState.size + 6) * 1.58,
    };
  }

  return {
    mode: "desktop",
    width: 1400,
    minHeight: 900,
    margin: 44,
    image: { x: 44, y: 44, width: 640, height: 812, padding: 18 },
    text: { x: 736, y: 96, width: 586 },
    titleSize: 50,
    bodySize: Math.max(22, appState.size + 4),
    titleLineHeight: 60,
    bodyLineHeight: Math.max(22, appState.size + 4) * 1.58,
  };
}

async function renderExportCanvas(scale = 1) {
  const layout = getExportLayout();
  const width = layout.width;
  const measureCanvas = document.createElement("canvas");
  const measureCtx = measureCanvas.getContext("2d");
  const title = appState.title.trim() || "Untitled";
  const body = appState.text.trim() || "Your writing will appear here.";

  measureCtx.font = `700 ${layout.titleSize}px ${appState.font}`;
  const titleLines = wrapCanvasText(measureCtx, title, layout.text.width, 3);
  const bodyTop = layout.text.y + titleLines.length * layout.titleLineHeight + 30;
  measureCtx.font = `400 ${layout.bodySize}px ${appState.font}`;
  const bodyLines = wrapCanvasText(measureCtx, body, layout.text.width);
  const contentBottom = bodyTop + bodyLines.length * layout.bodyLineHeight + layout.margin + 42;
  const height = Math.max(layout.minHeight, Math.ceil(contentBottom));

  const canvas = document.createElement("canvas");
  canvas.width = width * scale;
  canvas.height = height * scale;
  const ctx = canvas.getContext("2d");
  ctx.scale(scale, scale);

  const dark = appState.theme === "dark";
  const surface = dark ? "#1b2021" : "#ffffff";
  const surfaceStrong = dark ? "#242b2d" : "#edf1ee";
  const text = dark ? "#edf4ef" : "#17211c";
  const muted = dark ? "#a5b2ac" : "#637067";
  const panel = dark ? "#202728" : "#f9fbfa";
  const line = dark ? "#3b4548" : "#dfe6e1";

  ctx.fillStyle = surface;
  ctx.fillRect(0, 0, width, height);
  drawExportBackground(ctx, width, height, dark);

  const imageRect = { ...layout.image };
  if (layout.mode === "desktop") imageRect.height = height - layout.margin * 2;
  drawRoundRect(ctx, imageRect.x, imageRect.y, imageRect.width, imageRect.height, 24, "#ffffff", line);
  if (appState.image) {
    const img = await loadImage(appState.image);
    drawContainImage(ctx, img, imageRect.x, imageRect.y, imageRect.width, imageRect.height, imageRect.padding);
  } else {
    const gradient = ctx.createLinearGradient(imageRect.x, imageRect.y, imageRect.x + imageRect.width, imageRect.y + imageRect.height);
    gradient.addColorStop(0, dark ? "#0f5d57" : "#bde6dc");
    gradient.addColorStop(0.55, dark ? "#31525d" : "#f1cfbd");
    gradient.addColorStop(1, dark ? "#4e333f" : "#d8ead6");
    ctx.fillStyle = gradient;
    fillRoundRect(ctx, imageRect.x + imageRect.padding, imageRect.y + imageRect.padding, imageRect.width - imageRect.padding * 2, imageRect.height - imageRect.padding * 2, 18);
    ctx.fillStyle = dark ? "rgba(237,244,239,.86)" : "rgba(23,33,28,.74)";
    ctx.font = "700 34px Inter, Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("Writing Studio", imageRect.x + imageRect.width / 2, imageRect.y + imageRect.height / 2 - 18);
    ctx.font = "500 19px Inter, Arial, sans-serif";
    ctx.fillStyle = dark ? "rgba(237,244,239,.68)" : "rgba(23,33,28,.56)";
    ctx.fillText("Add an image to this panel", imageRect.x + imageRect.width / 2, imageRect.y + imageRect.height / 2 + 20);
  }

  const textPanelX = layout.mode === "desktop" ? 708 : 44;
  const textPanelY = layout.mode === "desktop" ? 44 : 640;
  const textPanelWidth = layout.mode === "desktop" ? width - textPanelX - layout.margin : width - layout.margin * 2;
  const textPanelHeight = height - textPanelY - layout.margin;
  drawRoundRect(ctx, textPanelX, textPanelY, textPanelWidth, textPanelHeight, 24, panel, line);

  ctx.fillStyle = text;
  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  ctx.font = `700 ${layout.titleSize}px ${appState.font}`;
  titleLines.forEach((line, index) => ctx.fillText(line, layout.text.x, layout.text.y + index * layout.titleLineHeight));

  ctx.font = `400 ${layout.bodySize}px ${appState.font}`;
  ctx.fillStyle = body === "Your writing will appear here." ? muted : text;
  bodyLines.forEach((line, index) => ctx.fillText(line, layout.text.x, bodyTop + index * layout.bodyLineHeight));

  ctx.fillStyle = muted;
  ctx.font = "700 18px Inter, Arial, sans-serif";
  ctx.textAlign = "right";
  ctx.fillText(`${layout.mode === "mobile" ? "Mobile export" : "Desktop export"} • ${exportWordCountLabel()}`, width - layout.margin, height - 34);

  return canvas;
}

function drawExportBackground(ctx, width, height, dark) {
  const first = ctx.createRadialGradient(width * 0.1, height * 0.06, 20, width * 0.1, height * 0.06, width * 0.55);
  first.addColorStop(0, dark ? "rgba(94,203,187,.18)" : "rgba(14,124,112,.12)");
  first.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = first;
  ctx.fillRect(0, 0, width, height);

  const second = ctx.createRadialGradient(width * 0.92, height * 0.12, 20, width * 0.92, height * 0.12, width * 0.48);
  second.addColorStop(0, dark ? "rgba(206,92,70,.12)" : "rgba(206,92,70,.10)");
  second.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = second;
  ctx.fillRect(0, 0, width, height);
}

function drawRoundRect(ctx, x, y, width, height, radius, fill, stroke) {
  ctx.fillStyle = fill;
  fillRoundRect(ctx, x, y, width, height, radius);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 2;
  roundRectPath(ctx, x, y, width, height, radius);
  ctx.stroke();
}

function fillRoundRect(ctx, x, y, width, height, radius) {
  roundRectPath(ctx, x, y, width, height, radius);
  ctx.fill();
}

function roundRectPath(ctx, x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + width, y, x + width, y + height, r);
  ctx.arcTo(x + width, y + height, x, y + height, r);
  ctx.arcTo(x, y + height, x, y, r);
  ctx.arcTo(x, y, x + width, y, r);
  ctx.closePath();
}

function drawContainImage(ctx, img, x, y, width, height, padding = 0) {
  const innerWidth = width - padding * 2;
  const innerHeight = height - padding * 2;
  const ratio = Math.min(innerWidth / img.naturalWidth, innerHeight / img.naturalHeight);
  const drawWidth = img.naturalWidth * ratio;
  const drawHeight = img.naturalHeight * ratio;
  const drawX = x + padding + (innerWidth - drawWidth) / 2;
  const drawY = y + padding + (innerHeight - drawHeight) / 2;
  ctx.drawImage(img, drawX, drawY, drawWidth, drawHeight);
}

function wrapCanvasText(ctx, text, maxWidth, maxLines = Infinity) {
  const sourceLines = text.split(/\n/);
  const lines = [];

  for (const sourceLine of sourceLines) {
    const words = sourceLine.trim().split(/\s+/).filter(Boolean);
    if (!words.length) {
      lines.push("");
      continue;
    }

    let line = "";
    for (const word of words) {
      const next = line ? `${line} ${word}` : word;
      if (ctx.measureText(next).width <= maxWidth) {
        line = next;
      } else {
        if (line) lines.push(line);
        line = word;
      }

      if (lines.length >= maxLines) break;
    }
    if (line && lines.length < maxLines) lines.push(line);
    if (lines.length >= maxLines) break;
  }

  return lines;
}

async function createPdfFromCanvas(canvas, mode = getExportMode()) {
  const portrait = mode === "mobile";
  const pageWidth = portrait ? 595.28 : 841.89;
  const pageHeight = portrait ? 841.89 : 595.28;
  const sliceHeight = Math.floor(canvas.width * (pageHeight / pageWidth));
  const slices = [];

  for (let y = 0; y < canvas.height; y += sliceHeight) {
    const height = Math.min(sliceHeight, canvas.height - y);
    const slice = document.createElement("canvas");
    slice.width = canvas.width;
    slice.height = height;
    const ctx = slice.getContext("2d");
    ctx.drawImage(canvas, 0, y, canvas.width, height, 0, 0, canvas.width, height);
    slices.push({
      bytes: dataUrlBytes(slice.toDataURL("image/jpeg", 0.92)),
      width: slice.width,
      height: slice.height,
    });
  }

  return createPdfFromImages(slices, pageWidth, pageHeight);
}

function createPdfFromImages(images, pageWidth, pageHeight) {
  const encoder = new TextEncoder();
  const parts = [];
  const offsets = [];
  let length = 0;

  const push = (part) => {
    parts.push(part);
    length += part.length;
  };

  const pushText = (text) => push(encoder.encode(text));
  const addObject = (id, objectParts) => {
    offsets[id] = length;
    pushText(`${id} 0 obj\n`);
    objectParts.forEach((part) => (typeof part === "string" ? pushText(part) : push(part)));
    pushText("\nendobj\n");
  };

  pushText("%PDF-1.4\n");
  const pageIds = images.map((_, index) => 3 + index * 3);
  addObject(1, ["<< /Type /Catalog /Pages 2 0 R >>"]);
  addObject(2, [`<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(" ")}] /Count ${images.length} >>`]);

  images.forEach((image, index) => {
    const pageId = 3 + index * 3;
    const imageId = pageId + 1;
    const contentId = pageId + 2;
    const drawWidth = pageWidth;
    const drawHeight = Math.min(pageHeight, (image.height / image.width) * pageWidth);
    const drawY = pageHeight - drawHeight;
    const imageName = `Im${index + 1}`;
    const stream = `q\n${drawWidth.toFixed(2)} 0 0 ${drawHeight.toFixed(2)} 0 ${drawY.toFixed(2)} cm\n/${imageName} Do\nQ`;

    addObject(pageId, [
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidth} ${pageHeight}] /Resources << /XObject << /${imageName} ${imageId} 0 R >> >> /Contents ${contentId} 0 R >>`,
    ]);
    addObject(imageId, [
      `<< /Type /XObject /Subtype /Image /Width ${image.width} /Height ${image.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${image.bytes.length} >>\nstream\n`,
      image.bytes,
      "\nendstream",
    ]);
    addObject(contentId, [`<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`]);
  });

  const xrefOffset = length;
  const objectCount = 2 + images.length * 3;
  pushText(`xref\n0 ${objectCount + 1}\n0000000000 65535 f \n`);
  for (let id = 1; id <= objectCount; id += 1) {
    pushText(`${String(offsets[id]).padStart(10, "0")} 00000 n \n`);
  }
  pushText(`trailer\n<< /Size ${objectCount + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`);

  return concatBytes(parts, length);
}

function createZip(files) {
  const encoder = new TextEncoder();
  const localParts = [];
  const centralParts = [];
  let offset = 0;
  let centralSize = 0;
  const now = new Date();
  const dosTime = (now.getHours() << 11) | (now.getMinutes() << 5) | Math.floor(now.getSeconds() / 2);
  const dosDate = ((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate();

  for (const file of files) {
    const name = encoder.encode(file.name);
    const data = file.data;
    const crc = crc32(data);
    const localHeader = zipLocalHeader(name, data.length, crc, dosTime, dosDate);
    localParts.push(localHeader, name, data);

    const centralHeader = zipCentralHeader(name, data.length, crc, dosTime, dosDate, offset);
    centralParts.push(centralHeader, name);
    centralSize += centralHeader.length + name.length;
    offset += localHeader.length + name.length + data.length;
  }

  const end = zipEndRecord(files.length, centralSize, offset);
  const totalLength =
    localParts.reduce((sum, part) => sum + part.length, 0) +
    centralParts.reduce((sum, part) => sum + part.length, 0) +
    end.length;

  return concatBytes([...localParts, ...centralParts, end], totalLength);
}

function zipLocalHeader(name, size, crc, dosTime, dosDate) {
  const header = new Uint8Array(30);
  const view = new DataView(header.buffer);
  view.setUint32(0, 0x04034b50, true);
  view.setUint16(4, 20, true);
  view.setUint16(6, 0, true);
  view.setUint16(8, 0, true);
  view.setUint16(10, dosTime, true);
  view.setUint16(12, dosDate, true);
  view.setUint32(14, crc, true);
  view.setUint32(18, size, true);
  view.setUint32(22, size, true);
  view.setUint16(26, name.length, true);
  view.setUint16(28, 0, true);
  return header;
}

function zipCentralHeader(name, size, crc, dosTime, dosDate, offset) {
  const header = new Uint8Array(46);
  const view = new DataView(header.buffer);
  view.setUint32(0, 0x02014b50, true);
  view.setUint16(4, 20, true);
  view.setUint16(6, 20, true);
  view.setUint16(8, 0, true);
  view.setUint16(10, 0, true);
  view.setUint16(12, dosTime, true);
  view.setUint16(14, dosDate, true);
  view.setUint32(16, crc, true);
  view.setUint32(20, size, true);
  view.setUint32(24, size, true);
  view.setUint16(28, name.length, true);
  view.setUint16(30, 0, true);
  view.setUint16(32, 0, true);
  view.setUint16(34, 0, true);
  view.setUint16(36, 0, true);
  view.setUint32(38, 0, true);
  view.setUint32(42, offset, true);
  return header;
}

function zipEndRecord(entries, centralSize, centralOffset) {
  const end = new Uint8Array(22);
  const view = new DataView(end.buffer);
  view.setUint32(0, 0x06054b50, true);
  view.setUint16(8, entries, true);
  view.setUint16(10, entries, true);
  view.setUint32(12, centralSize, true);
  view.setUint32(16, centralOffset, true);
  view.setUint16(20, 0, true);
  return end;
}

const crcTable = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i += 1) {
    let c = i;
    for (let k = 0; k < 8; k += 1) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

function crc32(bytes) {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i += 1) {
    crc = crcTable[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function textBytes(text) {
  return new TextEncoder().encode(text);
}

function base64Bytes(base64) {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

function dataUrlBytes(dataUrl) {
  return base64Bytes(dataUrl.split(",")[1]);
}

function concatBytes(parts, totalLength) {
  const result = new Uint8Array(totalLength);
  let offset = 0;
  for (const part of parts) {
    result.set(part, offset);
    offset += part.length;
  }
  return result;
}

function contentTypesXml(hasImage) {
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  ${hasImage ? '<Default Extension="png" ContentType="image/png"/>' : ""}
  <Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
</Types>`;
}

function rootRelsXml() {
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/>
</Relationships>`;
}

function documentRelsXml() {
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rIdImage1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/image1.png"/>
</Relationships>`;
}

function coreXml(title) {
  const date = new Date().toISOString();
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
  <dc:title>${escapeXml(title)}</dc:title>
  <dc:creator>Writing Studio</dc:creator>
  <cp:lastModifiedBy>Writing Studio</cp:lastModifiedBy>
  <dcterms:created xsi:type="dcterms:W3CDTF">${date}</dcterms:created>
  <dcterms:modified xsi:type="dcterms:W3CDTF">${date}</dcterms:modified>
</cp:coreProperties>`;
}

function documentXml(title, body, image, mode = getExportMode()) {
  const paragraphs = body
    .split(/\n{2,}/)
    .filter(Boolean)
    .map((paragraph) => paragraphXml(paragraph, Math.round(appState.size * 2), false))
    .join("");
  const mobile = mode === "mobile";
  const page = mobile
    ? '<w:pgSz w:w="12240" w:h="15840"/>'
    : '<w:pgSz w:w="15840" w:h="12240" w:orient="landscape"/>';

  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture">
  <w:body>
    ${image ? imageXml(image.width, image.height, mode) : ""}
    ${paragraphXml(title, 40, true)}
    ${paragraphs || paragraphXml("", Math.round(appState.size * 2), false)}
    ${paragraphXml(exportWordCountLabel(), 24, false)}
    <w:sectPr>
      ${page}
      <w:pgMar w:top="720" w:right="720" w:bottom="720" w:left="720" w:header="360" w:footer="360" w:gutter="0"/>
    </w:sectPr>
  </w:body>
</w:document>`;
}

function paragraphXml(text, size, isTitle) {
  const lines = text.split(/\n/);
  const runs = lines
    .map((line, index) => {
      const breakXml = index > 0 ? "<w:br/>" : "";
      return `${breakXml}<w:t xml:space="preserve">${escapeXml(line)}</w:t>`;
    })
    .join("");

  return `<w:p>
    <w:pPr><w:spacing w:after="${isTitle ? 280 : 160}"/></w:pPr>
    <w:r>
      <w:rPr>${isTitle ? "<w:b/>" : ""}<w:sz w:val="${size}"/></w:rPr>
      ${runs}
    </w:r>
  </w:p>`;
}

function imageXml(width, height, mode = getExportMode()) {
  const mobile = mode === "mobile";
  const maxWidth = 914400 * (mobile ? 6.2 : 6.8);
  const maxHeight = 914400 * (mobile ? 4.8 : 4.2);
  const ratio = Math.min(maxWidth / width, maxHeight / height, 1);
  const cx = Math.round(width * ratio);
  const cy = Math.round(height * ratio);

  return `<w:p>
    <w:r>
      <w:drawing>
        <wp:inline distT="0" distB="0" distL="0" distR="0">
          <wp:extent cx="${cx}" cy="${cy}"/>
          <wp:docPr id="1" name="Writing Studio Image"/>
          <a:graphic>
            <a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture">
              <pic:pic>
                <pic:nvPicPr>
                  <pic:cNvPr id="1" name="image1.png"/>
                  <pic:cNvPicPr/>
                </pic:nvPicPr>
                <pic:blipFill>
                  <a:blip r:embed="rIdImage1"/>
                  <a:stretch><a:fillRect/></a:stretch>
                </pic:blipFill>
                <pic:spPr>
                  <a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm>
                  <a:prstGeom prst="rect"><a:avLst/></a:prstGeom>
                </pic:spPr>
              </pic:pic>
            </a:graphicData>
          </a:graphic>
        </wp:inline>
      </w:drawing>
    </w:r>
  </w:p>`;
}

function escapeXml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

async function imageAsPng(dataUrl) {
  const img = await loadImage(dataUrl);
  const canvas = document.createElement("canvas");
  const maxWidth = 1400;
  const ratio = Math.min(maxWidth / img.naturalWidth, 1);
  canvas.width = Math.round(img.naturalWidth * ratio);
  canvas.height = Math.round(img.naturalHeight * ratio);
  const ctx = canvas.getContext("2d");
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  const png = canvas.toDataURL("image/png");
  return {
    width: canvas.width * 9525,
    height: canvas.height * 9525,
    bytes: png.split(",")[1],
  };
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

init();
