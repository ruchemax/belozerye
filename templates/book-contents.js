(() => {
  const contents = document.getElementById("document-contents");
  if (!contents) return;
  const contentsToggle = document.querySelector("[data-standalone-contents]");
  contentsToggle?.addEventListener("click", () => {
    contents.hidden = !contents.hidden;
    contentsToggle.setAttribute("aria-expanded", String(!contents.hidden));
    contentsToggle.setAttribute("aria-label", contents.hidden ? "Показать содержание" : "Скрыть содержание");
  });
  const entries = [...contents.querySelectorAll("[data-contents-entry]")];
  const buttons = new Map(entries.map((entry) => [entry,
    entry.querySelector("[data-contents-level-toggle]:not([aria-controls])")]));
  const managed = new Set();
  const update = () => {
    const parents = [];
    for (const entry of entries) {
      const level = Number(entry.dataset.contentsLevel);
      const boundary = parents.findIndex((parent) => parent.endKey && parent.endKey === entry.dataset.contentsKey);
      if (boundary !== -1) parents.splice(boundary);
      while (parents.length && parents.at(-1).level >= level) parents.pop();
      if (parents.length || managed.has(entry)) {
        entry.hidden = parents.some(({ button }) => button.getAttribute("aria-expanded") === "false");
        managed.add(entry);
      }
      const button = buttons.get(entry);
      if (button) parents.push({ level, button, endKey: entry.dataset.contentsEnd });
    }
  };
  for (const button of buttons.values()) {
    if (!button) continue;
    button.addEventListener("click", () => {
      const expanded = button.getAttribute("aria-expanded") === "true";
      button.setAttribute("aria-expanded", String(!expanded));
      button.setAttribute("aria-label", expanded ? "Показать подразделы" : "Свернуть подразделы");
      update();
    });
  }
  update();

  if (new URLSearchParams(location.search).get("embed") === "1") return;
  const addSectionControls = (panel, label, toggles, revealPanel) => {
    if (!panel || toggles.length === 0) return;
    const toolbar = document.createElement("div");
    toolbar.className = "book-section-controls";
    toolbar.setAttribute("role", "group");
    toolbar.setAttribute("aria-label", label);
    for (const [caption, expand] of [["Раскрыть всё", true], ["Закрыть всё", false]]) {
      const button = document.createElement("button");
      button.type = "button";
      button.dataset.sectionAction = expand ? "expand" : "collapse";
      button.title = caption;
      button.setAttribute("aria-label", caption);
      button.addEventListener("click", () => {
        if (expand) revealPanel?.();
        for (const toggle of toggles) {
          if (toggle.getAttribute("aria-expanded") !== String(expand)) toggle.click();
        }
      });
      toolbar.append(button);
    }
    panel.before(toolbar);
  };

  addSectionControls(contents, "Разделы оглавления",
    [...contents.querySelectorAll("button[data-contents-level-toggle][aria-expanded]")],
    () => {
      if (contents.hidden) document.querySelector("[data-contents-toggle]")?.click();
    });

  const text = document.querySelector(".document-body");
  if (text) {
    addSectionControls(text, "Разделы текста книги",
      [...text.querySelectorAll("button.heading-toggle[aria-expanded]")]);
  }
})();
