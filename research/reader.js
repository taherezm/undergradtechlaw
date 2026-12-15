(function () {
  const preview = document.getElementById("fn-preview");
  const excerpt = preview.querySelector(".excerpt");
  const nav = document.querySelector(".nav");
  const tapLayout = window.matchMedia("(max-width: 760px), (hover: none)");
  let active;
  let pinned = false;
  let hideTimer;

  function dismiss() {
    clearTimeout(hideTimer);
    if (!active) return;
    active.removeAttribute("aria-describedby");
    active = null;
    pinned = false;
    preview.hidden = true;
  }

  function dismissOutside(event) {
    if (active && !active.contains(event.target) && !preview.contains(event.target)) dismiss();
  }

  function place() {
    const ref = active.getBoundingClientRect();
    const top = nav.getBoundingClientRect().bottom;
    const edge = 12;
    const gap = 9;
    const above = ref.top - top - edge - gap;
    const below = window.innerHeight - ref.bottom - edge - gap;
    if (ref.bottom < top || ref.top > window.innerHeight) return dismiss();

    // Prefer the space above the reference. Keep long notes inside the viewport.
    preview.style.maxHeight = Math.max(above, below) + "px";
    const { width, height } = preview.getBoundingClientRect();
    const flip = height > above && below > above;
    const center = ref.left + ref.width / 2;
    const rightLimit = document.documentElement.clientWidth - width - edge;
    const left = Math.max(edge, Math.min(center - width / 2, rightLimit));
    preview.classList.toggle("below", flip);
    preview.style.setProperty("--pointer", (center - left) + "px");
    preview.style.left = left + "px";
    preview.style.top = (flip ? ref.bottom + gap : ref.top - height - gap) + "px";
  }

  function show(ref) {
    clearTimeout(hideTimer);
    if (active === ref) return;
    dismiss();
    const source = document.getElementById(ref.hash.slice(1));
    if (!source) return;

    // Reuse the note's wording and italics. Keep navigation in the original note.
    const copy = source.cloneNode(true);
    copy.querySelector(".back")?.remove();
    copy.querySelectorAll("a").forEach(link => link.replaceWith(link.textContent));
    excerpt.querySelector(".number").textContent = ref.textContent;
    excerpt.querySelector(".citation").replaceChildren(...copy.childNodes);
    active = ref;
    ref.setAttribute("aria-describedby", preview.id);
    preview.hidden = false;
    place();
    excerpt.scrollTop = 0;
  }

  function leave(event) {
    // Lifting a finger also fires pointerleave. Keep tap previews open for reading.
    if (pinned || event.pointerType === "touch") return;
    // Allow the pointer to cross the gap so readers can select or scroll the note.
    clearTimeout(hideTimer);
    hideTimer = setTimeout(() => {
      if (!active?.matches(":hover, :focus-visible") && !preview.matches(":hover")) dismiss();
    }, 160);
  }

  document.querySelectorAll(".post-body .fn-ref").forEach(ref => {
    ref.addEventListener("pointerenter", event => {
      if (!tapLayout.matches && event.pointerType !== "touch") show(ref);
    });
    ref.addEventListener("pointerleave", leave);
    ref.addEventListener("focus", () => {
      if (ref.matches(":focus-visible")) show(ref);
    });
    ref.addEventListener("blur", leave);
    ref.addEventListener("click", event => {
      // Keep keyboard activation and desktop clicks as links to the full footnote.
      const tap = event.pointerType === "touch" || (tapLayout.matches && event.detail > 0);
      if (!tap || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return dismiss();
      event.preventDefault();
      if (active === ref && pinned) return dismiss();
      show(ref);
      pinned = active === ref;
    });
  });
  preview.addEventListener("pointerenter", () => clearTimeout(hideTimer));
  preview.addEventListener("pointerleave", leave);
  document.addEventListener("pointerdown", dismissOutside, true);
  document.addEventListener("click", dismissOutside, true);
  document.addEventListener("focusin", dismissOutside);
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") dismiss();
  });
  window.addEventListener("blur", dismiss);
  window.addEventListener("resize", dismiss);
  window.addEventListener("scroll", () => {
    if (active) place();
  }, { passive: true });

  document.querySelectorAll(".reader .download").forEach(download => {
    download.addEventListener("toggle", () => {
      if (download.open) download.scrollIntoView({ block: "nearest" });
    });
    download.addEventListener("keydown", event => {
      if (event.key === "Escape" && download.open) {
        download.open = false;
        download.querySelector("summary").focus();
      }
    });
  });

  // Reveal the right article when a saved link points to a section or note.
  function revealTarget() {
    const target = document.getElementById(location.hash.slice(1));
    const article = target?.closest(".reader .full-article");
    if (article && !article.open) {
      article.open = true;
      target.scrollIntoView();
    }
  }
  revealTarget();
  window.addEventListener("hashchange", revealTarget);

  document.querySelectorAll(".reader .full-article").forEach(article => {
    const toggle = article.querySelector("summary");
    article.addEventListener("toggle", () => {
      if (article.open && toggle.getBoundingClientRect().top > window.innerHeight / 2) {
        toggle.scrollIntoView();
      }
      if (!article.open) {
        if (article.contains(active)) dismiss();
        if (article.contains(document.getElementById(location.hash.slice(1)))) {
          history.replaceState(history.state, "", location.pathname + location.search);
        }
      }
    });
  });
})();
