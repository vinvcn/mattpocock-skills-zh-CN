(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s),
    all = (s, r = document) => [...r.querySelectorAll(s)];
  const manifest = JSON.parse(
    new TextDecoder().decode(
      Uint8Array.from(atob($("#uml-document").textContent), (c) => c.charCodeAt(0)),
    ),
  );
  const body = document.body;
  const ns = "http://www.w3.org/2000/svg",
    small = matchMedia("(max-width:760px)");
  const reader = $("#reader");
  const statusNames = { fact: "事实", inference: "推断，待验证", proposal: "提案，未实施" };
  const typeNames = {
    SEQUENCE: "时序图",
    CLASS: "类图",
    ACTIVITY: "活动图",
    STATE: "状态图",
    OBJECT: "对象图",
    USECASE: "用例图",
    COMPONENT: "组件图",
  };
  function element(tag, cls, content) {
    const e = document.createElement(tag);
    e.className = cls;
    if (content) e.textContent = content;
    return e;
  }

  const overview = $("#overview"),
    outline = $(".outline", reader);
  const drawer = $("#drawer");
  let returnFocus, toastTimer;
  function openDrawer(title, content) {
    returnFocus = document.activeElement;
    $("#drawer-title").textContent = title;
    $("#drawer-content").replaceChildren(...content);
    reader.inert = true;
    drawer.hidden = false;
    $(".drawer").scrollTop = 0;
    $(".drawer-close").focus();
  }
  function closeDrawer() {
    drawer.hidden = true;
    $("#drawer-content").replaceChildren();
    reader.inert = false;
    returnFocus?.focus({ preventScroll: true });
  }
  $(".drawer-backdrop").onclick = $(".drawer-close").onclick = closeDrawer;

  function copyButton(text, source, cls = "btn") {
    const button = element("button", cls, text);
    button.onclick = async () => {
      let ok = false;
      try {
        await navigator.clipboard.writeText(source);
        ok = true;
      } catch {
        const area = element("textarea", "");
        area.value = source;
        area.style.position = "fixed";
        drawer.append(area);
        area.select();
        try {
          ok = document.execCommand("copy");
        } finally {
          area.remove();
          button.focus({ preventScroll: true });
        }
      }
      const toast = $("#toast");
      toast.textContent = ok ? "已复制" : "请选中文本手动复制";
      toast.hidden = false;
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => {
        toast.hidden = true;
      }, 2000);
    };
    return button;
  }
  function showSource(meta) {
    const source = manifest.source
      .split("\n")
      .slice(meta.sourceLine - 1, meta.endLine - 1)
      .join("\n");
    openDrawer("PlantUML 源码", [
      element("p", "muted", "diagramId: " + meta.id),
      element("pre", "source", source),
      copyButton("复制源码", source, "primary"),
    ]);
  }
  function showEvidence(panelId, items) {
    const content = [element("p", "muted", "代码取自生成时的快照，局部修图不会刷新代码。")];
    const group = manifest.claims.find((c) => c.panelId === panelId);
    if (group?.claims.length) {
      content.push(element("h3", "", "论断与状态"));
      for (const claim of group.claims) {
        const status = claim.status || group.status;
        const row = element("p", "");
        row.append(element("span", "badge " + status, status), " " + claim.reading);
        content.push(row);
      }
    }
    if (!items.length) content.push(element("p", "muted", "这张图没有代码快照。"));
    for (const item of items) {
      const snippet = manifest.snippets[manifest.evidence.indexOf(item)];
      const snapshot = element("article", "snapshot");
      const bar = element("div", "source-bar");
      bar.append(
        element("span", "", snippet.name),
        element("span", "", "SHA-256 " + item.sha256.slice(0, 12)),
      );
      const pre = element("pre", "source evidence-code");
      const gutter = element(
        "span",
        "gutter",
        item.content
          .split("\n")
          .map((_, i) => item.start + i)
          .join("\n"),
      );
      gutter.setAttribute("aria-hidden", "true");
      const code = element("code", "");
      // Only the local highlighter produces this escaped fragment. Copy the untouched snapshot.
      code.innerHTML = snippet.html;
      pre.append(gutter, code);
      snapshot.append(
        element("h3", "", item.path + ":" + item.start + "–" + item.end),
        bar,
        pre,
        copyButton("复制代码快照", item.content),
      );
      content.push(snapshot);
    }
    openDrawer("证据与可信度", content);
  }

  // Every figure owns its controls, SVG transform and connector. Only the pinned ID is shared.
  let immersed = null,
    selected = null;
  const diagrams = [];
  function sharePin(key) {
    selected = key;
    for (const diagram of diagrams) diagram.syncPin(key);
  }
  function mount(section, n) {
    const chapter = section.parentElement;
    const tab = outline.querySelectorAll("[data-view]")[n];
    const ui = (name) => $('[data-ui="' + name + '"]', section);
    const stage = ui("stage"),
      notes = ui("narrative"),
      link = ui("linker");
    const svg = $("svg[data-diagram-id]", stage);
    // Patching a historical document may retain an unchanged SVG with a left note column.
    const column = $(".diagram-explanation", svg);
    if (column) {
      const drawing = column.nextElementSibling;
      const offset = drawing?.transform.baseVal.getItem(0).matrix.e;
      if (offset) {
        drawing.removeAttribute("transform");
        svg.viewBox.baseVal.width -= offset;
      }
      column.remove();
    }
    const story = manifest.stories[n],
      meta = manifest.diagrams[n];
    const size = svg.viewBox.baseVal;
    const type = typeNames[svg.dataset.diagramType] || story.kind || "UML 图";
    const groups = new Map();
    const texts = all("text", svg);
    const buttons = story.notes.map(({ key, title, body, status }) => {
      const targets = texts
        .filter((t) => (t.textContent.match(/\bC\d+\b/g) || []).includes(key))
        .map((text) => {
          const parent = text.closest("g.message,g.entity,g.link,g.cluster,g.participant");
          const keys = parent?.textContent.match(/\bC\d+\b/g) || [];
          const g = parent && keys.every((k) => k === key) ? parent : text;
          g.dataset.story = key;
          return { text, g };
        });
      const primary = targets.find((t) => !t.text.textContent.includes("(" + key + ")")) || targets[0];
      const b = element(primary ? "button" : "div", "claim");
      b.dataset.key = key;
      const heading = title || body;
      const caution = status && status !== "fact" ? statusNames[status] + " · " : "";
      b.append(
        element("span", "cid", key),
        element("strong", "", caution + heading),
        element("span", "copy", title ? body : ""),
      );
      if (primary) groups.set(key, { ...primary, targets, b });
      else b.classList.add("static");
      return b;
    });
    for (const text of story.plain) buttons.push(element("p", "plain", text));
    if (story.verify) buttons.push(element("p", "plain", "待验证 · " + story.verify));
    svg.style.width = size.width + "px";
    svg.style.height = size.height + "px";
    const current = { svg, groups, w: size.width, h: size.height };
    let pin = null,
      over = null,
      lastMobile = null,
      active = null,
      scale = 1,
      tx = 0,
      ty = 0,
      fitScale = 1,
      autoFit = true,
      raf = 0;
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const midpoint = (r) => r.top + r.height / 2;
    // Compute both endpoints in viewport coordinates after each frame of pan, zoom or scroll.
    function schedule() {
      if (!raf)
        raf = requestAnimationFrame(() => {
          raf = 0;
          drawLink();
        });
    }
    function dot(id, x, y) {
      const c = ui(id.slice(1));
      c.setAttribute("cx", x);
      c.setAttribute("cy", y);
    }
    function drawLink() {
      link.setAttribute("hidden", "");
      if (!active || !notes.offsetWidth || small.matches) return;
      const { text, b } = current.groups.get(active);

      const ref = section.getBoundingClientRect(),
        r = stage.getBoundingClientRect(),
        nr = notes.getBoundingClientRect();
      const a = b.getBoundingClientRect(),
        z = text.getBoundingClientRect();
      if (
        !a.width ||
        !z.width ||
        midpoint(a) < nr.top ||
        midpoint(a) > nr.bottom ||
        z.left < r.left + 9 ||
        z.left > r.right - 8 ||
        midpoint(z) < r.top + 6 ||
        midpoint(z) > r.bottom - 5
      )
        return;
      const x = a.right - ref.left,
        y = midpoint(a) - ref.top;
      const end = z.left - ref.left - 10,
        endY = midpoint(z) - ref.top;
      const bend = r.left - ref.left + Math.min(35, Math.max(6, (end - (r.left - ref.left)) * 0.48));
      let d =
        "M" +
        x +
        "," +
        y +
        " C" +
        bend +
        "," +
        y +
        " " +
        (bend - 8) +
        "," +
        endY +
        " " +
        Math.min(end, bend + 22) +
        "," +
        endY +
        " H" +
        end;
      if (text.closest(".entity")) {
        const target = text.closest(".entity").getBoundingClientRect();
        const obstacle = all(".entity", current.svg)
          .map((el) => el.getBoundingClientRect())
          .find((b) => b.right < target.left && b.bottom > midpoint(z) && b.top < midpoint(z));
        if (obstacle) {
          const bottom = obstacle.bottom - ref.top + 9,
            approach = (obstacle.right + target.left) / 2 - ref.left;
          d =
            "M" +
            x +
            "," +
            y +
            " C" +
            bend +
            "," +
            y +
            " " +
            bend +
            "," +
            bottom +
            " " +
            (bend + 18) +
            "," +
            bottom +
            " H" +
            (approach - 6) +
            " q6,0 6,-6 V" +
            (endY + 5) +
            " q0,-5 5,-5 H" +
            end;
        }
      }
      ui("wire").setAttribute("d", d);
      ui("halo").setAttribute("d", d);
      dot("#tail", x, y);
      dot("#tip", end, endY);
      link.removeAttribute("hidden");
    }
    function setActive() {
      if (!current) return;
      const next = over || pin || (small.matches ? lastMobile : null);
      if (small.matches && next) {
        const btn = current.groups.get(next).b;
        const label = $("strong", btn).cloneNode(true);
        ui("mini").replaceChildren(label, document.createTextNode("　" + $(".copy", btn).textContent));
      }
      ui("unpin").hidden = !pin;
      ui("unpin").textContent = "取消固定 " + (pin || "");
      for (const [key, { targets, b }] of current.groups) {
        b.classList.toggle("active", key === next);
        b.setAttribute("aria-pressed", String(key === pin));
        for (const { g } of targets) g.classList.toggle("on-story", key === next);
      }
      if (next !== active) {
        all(".mark-bg", current.svg).forEach((mark) => mark.remove());
        active = next;
        if (next)
          for (const { g } of current.groups.get(next).targets) {
            if (!g.classList.contains("message")) continue;
            const labels = all("text", g).map((t) => t.getBBox());
            const x = Math.min(...labels.map((b) => b.x)),
              right = Math.max(...labels.map((b) => b.x + b.width));
            const y = Math.min(...labels.map((b) => b.y)),
              bottom = Math.max(...labels.map((b) => b.y + b.height));
            const mark = document.createElementNS(ns, "rect");
            for (const [k, v] of Object.entries({
              x: x - 5,
              y: y - 1,
              width: right - x + 10,
              height: bottom - y + 1,
              rx: 4,
              class: "mark-bg",
            }))
              mark.setAttribute(k, v);
            g.prepend(mark);
          }
      }
      schedule();
    }
    function paint() {
      const w = current.w * scale,
        h = current.h * scale,
        sx = stage.clientWidth,
        sy = stage.clientHeight;
      tx = clamp(tx, Math.min(0, sx / 2 - w), Math.max(sx / 2, sx - w));
      ty = clamp(ty, Math.min(0, sy / 2 - h), Math.max(sy / 2, sy - h));
      current.svg.style.transform = "translate(" + tx + "px," + ty + "px) scale(" + scale + ")";
      ui("scale").textContent = Math.round(scale * 100) + "%";
      schedule();
    }
    function fit() {
      if (!current || !stage.clientWidth || !stage.clientHeight) return;
      const pad = small.matches ? 10 : 28;
      fitScale = Math.min((stage.clientWidth - pad) / current.w, (stage.clientHeight - pad) / current.h);
      scale = fitScale = Math.min(2, Math.max(0.001, fitScale));
      tx = (stage.clientWidth - current.w * scale) / 2;
      ty = (stage.clientHeight - current.h * scale) / 2;
      autoFit = true;
      paint();
    }
    function reveal(key) {
      if (!key) return;
      const { text, b } = current.groups.get(key);
      const s = stage.getBoundingClientRect(),
        r = text.getBoundingClientRect();
      if (
        r.left < s.left + 20 ||
        r.right > s.right - 28 ||
        r.top < s.top + 18 ||
        r.bottom > s.bottom - 18
      ) {
        tx += s.left + s.width * 0.35 - r.left;
        ty += midpoint(s) - midpoint(r);
        autoFit = false;
        paint();
      }
      keepNoteVisible(b);
    }
    function keepNoteVisible(b) {
      if (small.matches || !notes.offsetWidth) return;
      const nr = notes.getBoundingClientRect(),
        br = b.getBoundingClientRect();
      if (br.top < nr.top || br.bottom > nr.bottom) notes.scrollTop += midpoint(br) - midpoint(nr);
    }
    function select(key) {
      lastMobile = key;
      over = null;
      sharePin(selected === key ? null : key);
      if (small.matches && pin && scale < 0.75) {
        zoom(0.86);
        const s = stage.getBoundingClientRect(),
          r = current.groups.get(key).text.getBoundingClientRect();
        tx += s.left + s.width * 0.24 - r.left;
        ty += midpoint(s) - midpoint(r);
        paint();
      }
      reveal(pin);
    }
    function syncPin(key) {
      pin = groups.has(key) ? key : null;
      setActive();
    }
    ui("claims").replaceChildren(...buttons);
    ui("type").textContent =
      n + 1 + " / " + manifest.diagrams.length + "　" + type + " · " + statusNames[story.status];
    ui("context").textContent = story.heading || type;
    ui("context").dataset.abbr = type;
    ui("hint").hidden = !groups.size;
    lastMobile = groups.keys().next().value;
    ui("mini").hidden = !groups.size;
    const panelId = section.dataset.panelId;
    const items = manifest.evidence.filter((e) => e.panelId === panelId);
    ui("refs").textContent = items.length ? "证据 · " + items.length : "证据";
    ui("refs").onclick = () => showEvidence(panelId, items);
    ui("src").onclick = () => showSource(meta);
    function zoom(value, x = stage.clientWidth / 2, y = stage.clientHeight / 2) {
      const z = clamp(value, Math.min(0.2, fitScale * 0.55), Math.max(5, fitScale * 2));
      tx = x - ((x - tx) * z) / scale;
      ty = y - ((y - ty) * z) / scale;
      scale = z;
      autoFit = false;
      paint();
    }
    let wasFolded = false,
      expectedNative = false;
    function fold(state) {
      section.classList.toggle("folded", state);
      const b = ui("fold");
      b.title = state ? "展开文字" : "收起文字";
      b.setAttribute("aria-label", b.title);
      b.setAttribute("aria-expanded", String(!state));
      fit();
      schedule();
    }
    function immersion(state) {
      if (state === section.classList.contains("expanded")) return;
      over = null;
      if (state) {
        wasFolded = section.classList.contains("folded");
        chapter.style.minHeight = chapter.offsetHeight + "px";
        immersed = section;
      } else {
        chapter.style.removeProperty("min-height");
        immersed = null;
      }
      section.classList.toggle("expanded", state);
      body.classList.toggle("immersive", state);
      for (const other of diagrams) if (other.section !== section) other.section.inert = state;
      $(".mast", reader).inert = state;
      overview.inert = state;
      $("span", ui("full")).textContent = state ? "退出全屏" : "全屏";
      $(".gestures", section).textContent = state
        ? "Esc 退出　·　拖动平移　·　滚轮缩放"
        : "点击全屏　·　按住拖动　·　滚轮翻页";
      if (!state) fold(wasFolded);
      setActive();
      fit();
      if (state) stage.focus({ preventScroll: true });
      else refreshDirectory();
    }
    async function fullscreen() {
      if (immersed && immersed !== section) return;
      if (immersed) {
        if (document.fullscreenElement) await document.exitFullscreen().catch(() => {});
        expectedNative = false;
        immersion(false);
      } else {
        immersion(true);
        try {
          if (document.fullscreenEnabled) await document.documentElement.requestFullscreen();
        } catch {
          /* The section already fills the viewport. */
        }
      }
    }
    document.addEventListener("fullscreenchange", () => {
      if (immersed !== section) return;
      if (document.fullscreenElement) expectedNative = true;
      else if (expectedNative) {
        expectedNative = false;
        immersion(false);
      }
    });
    ui("full").onclick = fullscreen;
    ui("fit").onclick = fit;
    ui("scale").onclick = () => zoom(1);
    ui("fold").onclick = () => fold(!section.classList.contains("folded"));
    ui("plus").onclick = () => zoom(scale * 1.22);
    ui("minus").onclick = () => zoom(scale / 1.22);
    ui("unpin").onclick = () => {
      over = null;
      sharePin(null);
    };
    for (const [key, { b, targets }] of groups) {
      for (const { g: target, text } of [{ g: b }, ...targets]) {
        target.addEventListener("pointerenter", (e) => {
          if (e.pointerType !== "touch" && !e.buttons && !small.matches) {
            over = key;
            if (text) keepNoteVisible(b);
            setActive();
          }
        });
        target.addEventListener("pointerleave", () => {
          if (over === key) {
            over = null;
            setActive();
          }
        });
      }
      b.addEventListener("focus", () => {
        if (b.matches(":focus-visible")) {
          over = key;
          setActive();
          reveal(key);
        }
      });
      b.addEventListener("blur", () => {
        if (over === key) {
          over = null;
          setActive();
        }
      });
      b.onclick = () => select(key);
    }
    notes.addEventListener("scroll", schedule);
    stage.addEventListener(
      "wheel",
      (e) => {
        // Normal wheel and touch scrolling belong to the document, even over the SVG.
        if (immersed !== section && !e.ctrlKey) return;
        e.preventDefault();
        const r = stage.getBoundingClientRect();
        if (e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
          tx -= e.deltaX || e.deltaY;
          autoFit = false;
          paint();
          return;
        }
        zoom(
          scale * Math.exp(-clamp(e.deltaY * (e.deltaMode === 1 ? 15 : 1), -200, 200) * 0.0016),
          e.clientX - r.left,
          e.clientY - r.top,
        );
      },
      { passive: false },
    );
    // Keep pointer capture during drags, and suppress click-to-fullscreen after a drag or pinch.
    const pts = new Map();
    let start = null,
      moved = false,
      gesture = null;
    function pair() {
      const [a, b] = [...pts.values()];
      return {
        x: (a.x + b.x) / 2,
        y: (a.y + b.y) / 2,
        d: Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)),
      };
    }
    stage.addEventListener("pointerdown", (e) => {
      if (e.button !== 0 || pts.size > 1) return;
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      stage.setPointerCapture(e.pointerId);
      if (pts.size === 1) {
        start = { x: e.clientX, y: e.clientY, tx, ty };
        moved = false;
      } else {
        gesture = pair();
        moved = true;
      }
    });
    stage.addEventListener("pointermove", (e) => {
      if (!pts.has(e.pointerId)) return;
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pts.size === 2) {
        const g = pair(),
          r = stage.getBoundingClientRect();
        tx += g.x - gesture.x;
        ty += g.y - gesture.y;
        zoom((scale * g.d) / gesture.d, g.x - r.left, g.y - r.top);
        gesture = g;
        return;
      }
      const dx = e.clientX - start.x,
        dy = e.clientY - start.y;
      if (!moved && Math.hypot(dx, dy) < 5) return;
      moved = true;
      stage.classList.add("dragging");
      over = null;
      setActive();
      autoFit = false;
      tx = start.tx + dx;
      ty = start.ty + dy;
      paint();
    });
    function end(e) {
      if (!pts.delete(e.pointerId)) return;
      if (pts.size) {
        start = { ...[...pts.values()][0], tx, ty };
        moved = true;
        return;
      }
      stage.classList.remove("dragging");
      if (
        !moved &&
        e.type === "pointerup" &&
        Math.hypot(start.x - e.clientX, start.y - e.clientY) < 5 &&
        !body.classList.contains("immersive")
      )
        fullscreen();
      start = null;
    }
    for (const t of ["pointerup", "pointercancel", "lostpointercapture"]) stage.addEventListener(t, end);
    stage.addEventListener("click", (e) => {
      if (e.detail === 0 && !e.pointerType && e.target === stage) fullscreen();
    });
    function keydown(e) {
      const k = e.key;
      if (k === "Escape") {
        if (body.classList.contains("immersive")) fullscreen();
        else {
          over = null;
          sharePin(null);
        }
        return;
      }
      if (k === "f" || k === "F" || (e.target === stage && k === "Enter")) fullscreen();
      else if (k === "0") fit();
      else if (k === "+" || k === "=") zoom(scale * 1.22);
      else if (k === "-") zoom(scale / 1.22);
      else if (k.startsWith("Arrow") && (immersed === section || e.target === stage)) {
        if (k === "ArrowDown") ty -= 48;
        if (k === "ArrowUp") ty += 48;
        if (k === "ArrowRight") tx -= 48;
        if (k === "ArrowLeft") tx += 48;
        autoFit = false;
        paint();
      } else return;
      e.preventDefault();
    }
    small.addEventListener("change", () => {
      over = null;
      setActive();
      fit();
    });
    const observer = new ResizeObserver(() => {
      if (autoFit) fit();
      else paint();
      setActive();
    });
    observer.observe(stage);
    observer.observe(notes);
    document.fonts.ready.then(() => {
      if (autoFit) fit();
      schedule();
    });
    return { section, tab, syncPin, keydown, schedule, fit };
  }
  for (const section of all(".study", reader)) diagrams.push(mount(section, diagrams.length));

  let reading = null,
    frame = 0;
  const mast = $(".mast", reader);
  function refreshDirectory() {
    if (immersed) return;
    const top = mast.offsetHeight + Math.min(160, innerHeight * 0.22);
    const atEnd = scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
    const visible = diagrams.filter((d) => d.section.getBoundingClientRect().top <= top);
    reading = atEnd ? diagrams.at(-1) : visible.at(-1);
    if (scrollY < 5 && overview.offsetHeight) reading = null;
    const current = reading?.tab || $(".jump", outline);
    if (!current.hasAttribute("aria-current")) {
      $(".jump[aria-current]", outline)?.removeAttribute("aria-current");
      current.setAttribute("aria-current", "location");
      const r = current.getBoundingClientRect(),
        nav = outline.getBoundingClientRect();
      if (r.left < nav.left || r.right > nav.right) outline.scrollLeft += r.left - nav.left - 12;
    }
    for (const d of diagrams) d.schedule();
  }
  function onScroll() {
    if (!frame)
      frame = requestAnimationFrame(() => {
        frame = 0;
        refreshDirectory();
      });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  document.addEventListener("keydown", (e) => {
    if (!drawer.hidden) {
      if (e.key === "Escape") closeDrawer();
      return;
    }
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const owner = diagrams.find((d) =>
      immersed ? d.section === immersed : d.section.contains(e.target),
    );
    (owner || reading || diagrams[0]).keydown(e);
  });
  for (const d of diagrams) d.fit();
  refreshDirectory();
})();
