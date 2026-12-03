// A browser-side CSS geometry contract. These fixtures mirror the shipping
// component classes/slots; mounted React interaction tests live in Vitest.
export function runGeometryFixtures({
  resizeTextarea,
  resetTextareaResize,
  readTabOverflow,
  scrollTabs,
  revealTab,
}) {
  const failures = [];
  let cases = 0;
  const tolerance = 1;
  const rect = (node) => node.getBoundingClientRect();
  const center = (node) => {
    const r = rect(node);
    return r.top + r.height / 2;
  };
  const assert = (condition, message) => {
    if (!condition) throw new Error(message);
  };
  const near = (actual, expected, message) =>
    assert(
      Math.abs(actual - expected) <= tolerance,
      `${message}: ${actual.toFixed(2)} != ${expected.toFixed(2)}`,
    );
  const inside = (node, parent, message) => {
    const a = rect(node),
      b = rect(parent);
    assert(
      a.left >= b.left - tolerance && a.right <= b.right + tolerance,
      `${message}: inline overflow`,
    );
    assert(
      a.top >= b.top - tolerance && a.bottom <= b.bottom + tolerance,
      `${message}: block overflow`,
    );
  };
  const noOverflow = (node, message) =>
    assert(
      node.scrollWidth <= node.clientWidth + tolerance,
      `${message}: scroll overflow`,
    );
  const svg = (size) =>
    `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 16 16"><path d="M2 8l4 4 8-8" fill="none" stroke="currentColor"/></svg>`;
  const homeIcon =
    '<svg aria-hidden="true" class="pm-breadcrumb-home-icon" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m3 10 9-7 9 7v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 21v-6h6v6"/></svg>';
  const button = (
    label,
    { classes = "", icon = false, full = false, link = false } = {},
  ) => {
    const tag = link ? "a" : "button";
    return `<${tag} ${link ? 'href="#"' : 'type="button"'} class="pm-btn ${classes}" data-variant="${link ? "link" : "text"}" data-size="sm" data-color="default" data-justify="center" ${icon ? 'data-icon-only aria-label="Close"' : ""} ${full ? "data-full-width" : ""}><span class="pm-btn-content" data-justify="center">${icon ? `<span class="pm-btn-icon pm-btn-icon-only">${svg(14)}</span>` : `<span class="pm-btn-label">${label}</span>`}</span></${tag}>`;
  };
  let fixture;
  function run(name, html, check) {
    cases++;
    fixture.innerHTML = html;
    const q = (selector) => {
      const node = fixture.querySelector(selector);
      assert(node, `missing ${selector}`);
      return node;
    };
    try {
      check(q);
    } catch (error) {
      failures.push(`${name}: ${error.message}`);
    }
    fixture.replaceChildren();
  }
  for (const theme of ["light", "dark"]) {
    document.documentElement.dataset.theme = theme;
    for (const dir of ["ltr", "rtl"]) {
      // Exercise nested direction rather than relying on document direction.
      document.documentElement.dir = dir === "ltr" ? "rtl" : "ltr";
      for (const width of [180, 320, 640]) {
        fixture = document.createElement("div");
        fixture.dir = dir;
        fixture.style.cssText = `width:${width}px;margin:0;position:relative;font-family:var(--pm-font-sans);font-size:var(--pm-text-md);line-height:var(--pm-leading-base);`;
        document.body.append(fixture);
        const key = `${theme}/${dir}/${width}`;
        const long =
          "Benachrichtigungseinstellungen " +
          "Verbindungswiederherstellung".repeat(3);
        const help = "Additional information for the selected setting. " + long;
        for (const component of ["checkbox", "radio", "switch"]) {
          for (const host of ["plain", "prose"]) {
            let labelOnlyOffset;
            for (const mode of [
              "label",
              "described",
              "description-only",
              "long-label",
              "long-described",
            ]) {
              const control =
                component === "checkbox"
                  ? `<span class="pm-checkbox-indicator">${svg(14)}</span>`
                  : component === "radio"
                    ? '<span class="pm-radio-indicator"><span class="pm-radio-dot"></span></span>'
                    : '<span class="pm-switch-thumb"></span>';
              const label =
                mode === "description-only"
                  ? ""
                  : `<span class="pm-${component}-label">${mode.startsWith("long-") ? long : "Enabled"}</span>`;
              const description =
                mode === "label" || mode === "long-label"
                  ? ""
                  : `<span class="pm-${component}-description">${help}</span>`;
              // Mirror the actual field wrappers, including the hidden native
              // form input Radix renders as an absolutely positioned sibling.
              const outer = component === "radio" ? "div" : "label";
              const inner = component === "radio" ? "label" : "span";
              const prose =
                host === "prose"
                  ? "<style>.review-prose label { display: block; align-items: center; line-height: 2; } .review-prose span { font-size: 18px; line-height: 2; }</style>"
                  : "";
              run(
                `${key}/${component}/${host}/${mode}`,
                `${prose}<div class="review-prose"><${outer} class="pm-${component}-field" data-align="${label ? "label" : "description"}"><button class="pm-${component}" data-state="checked">${control}</button><input aria-hidden="true" type="${component === "radio" ? "radio" : "checkbox"}" tabindex="-1" style="position:absolute;opacity:0;pointer-events:none;margin:0"><${inner} class="pm-${component}-text">${label}${description}</${inner}></${outer}></div>`,
                (q) => {
                  const c = q(`.pm-${component}`),
                    field = q(`.pm-${component}-field`),
                    text = q(`.pm-${component}-text`),
                    first = text.firstElementChild;
                  const style = getComputedStyle(first);
                  const lineHeight = parseFloat(style.lineHeight);
                  const expectedLeading = label
                    ? "--pm-leading-base"
                    : "--pm-leading-tight";
                  near(
                    lineHeight,
                    parseFloat(style.fontSize) *
                      parseFloat(style.getPropertyValue(expectedLeading)),
                    "natural text leading",
                  );
                  near(
                    center(c),
                    rect(first).top + lineHeight / 2,
                    "control vs first text line",
                  );
                  const offset = center(c) - rect(field).top;
                  if (mode === "label") labelOnlyOffset = offset;
                  if (label)
                    near(
                      offset,
                      labelOnlyOffset,
                      "description or wrapping must not move control",
                    );
                  if (description && label)
                    assert(
                      rect(q(`.pm-${component}-description`)).top >=
                        rect(first).bottom,
                      "description starts below complete label",
                    );
                  inside(text, fixture, "field text");
                  noOverflow(text, "field text");
                  const indicator = c.firstElementChild;
                  inside(indicator, c, "indicator");
                  if (component !== "switch")
                    near(center(indicator), center(c), "indicator center");
                },
              );
            }
          }
        }
        // Inline-size containment used to make the nav effectively zero-width
        // when it was a non-stretch flex child. Test the collapsed demo's
        // actual composition and responsive positions, not jsdom visibility.
        for (const collapsed of [true, false]) {
          const items = collapsed
            ? ["Home", "...", "Components", "Breadcrumb"]
            : [
                "Home",
                "Workspace",
                "Design system",
                "Components",
                "Breadcrumb",
              ];
          const ancestorMenu = (size) =>
            `<li class="pm-breadcrumb-responsive-overflow pm-breadcrumb-responsive-overflow-${size}"><button class="pm-breadcrumb-overflow-trigger">${svg(14)}</button></li><li class="pm-breadcrumb-responsive-separator pm-breadcrumb-responsive-separator-${size}">${svg(14)}</li>`;
          const path = items
            .map((item, i) => {
              const pos =
                i === 0
                  ? "first"
                  : i === items.length - 1
                    ? "current"
                    : i === items.length - 2
                      ? "parent"
                      : "middle";
              const content =
                item === "..."
                  ? `<span class="pm-breadcrumb-ellipsis">${svg(14)}</span>`
                  : i === items.length - 1
                    ? `<span class="pm-breadcrumb-page"><span class="pm-breadcrumb-label">${item}</span></span>`
                    : `<a class="pm-breadcrumb-link ${i === 0 ? "pm-breadcrumb-root-link" : ""}" href="#">${i === 0 ? homeIcon : ""}<span class="pm-breadcrumb-label ${i === 0 ? "pm-breadcrumb-root-label" : ""}">${item}</span></a>`;
              return `<li class="pm-breadcrumb-item" data-breadcrumb-position="${pos}">${content}</li>${pos !== "current" ? `<li class="pm-breadcrumb-separator" data-after-position="${pos}">${svg(14)}</li>` : ""}${i === 0 ? `${collapsed ? "" : ancestorMenu("medium")}${ancestorMenu("narrow")}` : ""}`;
            })
            .join("");
          run(
            `${key}/breadcrumb/start-stack/${collapsed}`,
            `<div class="pm-stack" data-direction="column" data-align="start"><nav class="pm-breadcrumb"><ol class="pm-breadcrumb-list">${path}</ol></nav>${button("Collapse levels")}</div>`,
            (q) => {
              const nav = q(".pm-breadcrumb"),
                current = q('[data-breadcrumb-position="current"]');
              near(rect(nav).width, width, "breadcrumb uses available width");
              const root = q(".pm-breadcrumb-root-link"),
                icon = q(".pm-breadcrumb-home-icon");
              near(center(icon), center(current), "deep-path Home icon center");
              near(center(root), center(current), "deep-path root link center");
              near(
                center(q(".pm-breadcrumb-separator")),
                center(current),
                "deep-path separator center",
              );
              if (width === 640)
                near(
                  center(q(".pm-breadcrumb-root-label")),
                  center(q(".pm-breadcrumb-page .pm-breadcrumb-label")),
                  "root and current text centers",
                );
              assert(
                rect(current).width > 0,
                "current location has visible space",
              );
              if (width === 640) {
                for (const item of nav.querySelectorAll(".pm-breadcrumb-item"))
                  assert(rect(item).width > 0, "wide path level visible");
                assert(
                  Boolean(nav.querySelector(".pm-breadcrumb-ellipsis")) ===
                    collapsed,
                  "explicit omission marker",
                );
                assert(
                  !rect(q(".pm-breadcrumb-responsive-overflow-narrow")).width,
                  "wide path must not collapse",
                );
              } else {
                assert(
                  rect(q(".pm-breadcrumb-responsive-overflow-narrow")).width >
                    0,
                  "narrow overflow remains available",
                );
              }
              assert(
                rect(q(".pm-btn")).width < width,
                "toggle stays content-sized",
              );
            },
          );
        }
        // Short paths must contribute intrinsic width in the MCP-style nested
        // header, rather than collapsing to an icon at the deep-path query.
        for (const composition of [
          "column",
          "header",
          "shrinking-header",
          "growing-header",
        ]) {
          for (const labels of ["normal", "long"]) {
            // An unshrinkable nested flex group needs enough available space.
            if (composition === "header" && (width < 320 || labels === "long"))
              continue;
            const rootLabel = labels === "normal" ? "Developer MCP" : long;
            const pageLabel =
              labels === "normal" ? "Overview" : "Current " + long;
            const path = `<nav class="pm-breadcrumb" data-breadcrumb-short><ol class="pm-breadcrumb-list"><li class="pm-breadcrumb-item" data-breadcrumb-position="first"><a href="#" class="pm-breadcrumb-link pm-breadcrumb-root-link">${homeIcon}<span class="pm-breadcrumb-label pm-breadcrumb-root-label">${rootLabel}</span></a></li><li class="pm-breadcrumb-separator" data-after-position="first">${svg(14)}</li><li class="pm-breadcrumb-item" data-breadcrumb-position="current"><span class="pm-breadcrumb-page" aria-current="page"><span class="pm-breadcrumb-label">${pageLabel}</span></span></li></ol></nav>`;
            const header = `<div class="pm-stack" data-direction="row" data-gap="md" data-align="center" data-justify="between" data-wrap="wrap"><div class="pm-stack" data-direction="row" data-gap="sm" data-align="center" data-wrap="${composition === "growing-header" ? "nowrap" : "wrap"}" ${composition === "growing-header" ? "data-grow data-shrink" : composition === "shrinking-header" ? "data-shrink" : ""}>${button("Sidebar", { icon: true })}${path}</div><div class="pm-stack" data-direction="row" data-align="center" data-gap="sm">${button("Documentation", { link: true })}</div></div>`;
            const html =
              composition === "column"
                ? `<div class="pm-stack" data-direction="column" data-align="start">${path}</div>`
                : header;
            run(
              `${key}/breadcrumb/short/${composition}/${labels}`,
              html,
              (q) => {
                const nav = q(".pm-breadcrumb"),
                  root = q(".pm-breadcrumb-root-link"),
                  icon = q(".pm-breadcrumb-home-icon"),
                  rootText = q(".pm-breadcrumb-root-label"),
                  current = q(".pm-breadcrumb-page .pm-breadcrumb-label"),
                  separator = q(".pm-breadcrumb-separator");
                inside(nav, fixture, "short breadcrumb");
                inside(icon, nav, "home icon");
                inside(separator, nav, "separator");
                // At 180px the growing left group shares space with a fixed
                // action and trigger. Only the icon/separator may fit; labels
                // remain in the DOM with the same accessible link name.
                if (!(composition === "growing-header" && width === 180))
                  assert(
                    rect(rootText).width > 0 && rect(current).width > 0,
                    "both short path labels have visible space",
                  );
                near(
                  center(icon),
                  center(current),
                  "home icon vs current text center",
                );
                near(
                  center(rootText),
                  center(current),
                  "root vs current text center",
                );
                near(
                  center(root),
                  center(current),
                  "root link vs current text center",
                );
                near(
                  center(separator),
                  center(current),
                  "separator vs current text center",
                );
                noOverflow(q(".pm-breadcrumb-list"), "short breadcrumb");
                if (
                  width >= 320 &&
                  labels === "normal" &&
                  (composition !== "growing-header" || width === 640)
                ) {
                  noOverflow(rootText, "fitting root label");
                  noOverflow(current, "fitting current label");
                  assert(
                    rect(nav).width < width,
                    "short path stays content-sized",
                  );
                }
                if (
                  composition !== "column" &&
                  width === 640 &&
                  labels === "normal"
                )
                  near(
                    center(q(".pm-btn")),
                    center(nav),
                    "trigger vs breadcrumb center",
                  );
              },
            );
          }
        }
        if (width >= 320) {
          for (const density of ["comfortable", "compact"]) {
            const compact = density === "compact";
            const subtitle = "Quick-add, selection and read-only ports";
            run(
              `${key}/graph/node-shell/${density}`,
              `<div class="pm-graph-node" data-density="${density}" data-tone="accent" data-output-count="2"><div class="pm-stack pm-graph-node__header" data-direction="row" data-align="center" data-gap="sm"><div class="pm-stack pm-graph-node__title-wrap" data-direction="column" data-align="stretch" data-gap="xs"><span class="pm-typography-text pm-graph-node__title" data-size="${compact ? "xs" : "sm"}" data-weight="semibold" data-color="default" data-leading="tight">Review</span><span class="pm-typography-text pm-graph-node__subtitle" data-size="xs" data-weight="regular" data-color="muted" data-leading="tight" ${compact ? "data-truncate" : ""}>${subtitle}</span></div></div></div>`,
              (q) => {
                const shell = q(".pm-graph-node"),
                  header = q(".pm-graph-node__header"),
                  title = q(".pm-graph-node__title"),
                  sub = q(".pm-graph-node__subtitle"),
                  group = q(".pm-graph-node__title-wrap");
                const titleStyle = getComputedStyle(title),
                  subStyle = getComputedStyle(sub);
                near(
                  parseFloat(titleStyle.fontSize),
                  parseFloat(
                    titleStyle.getPropertyValue(
                      compact ? "--pm-text-xs" : "--pm-text-sm",
                    ),
                  ),
                  "node title font size",
                );
                near(
                  parseFloat(titleStyle.fontWeight),
                  parseFloat(
                    titleStyle.getPropertyValue("--pm-font-weight-semibold"),
                  ),
                  "node title weight",
                );
                near(
                  parseFloat(subStyle.fontSize),
                  parseFloat(subStyle.getPropertyValue("--pm-text-xs")),
                  "node subtitle font size",
                );
                near(
                  center(group),
                  center(header),
                  "header content vertical center",
                );
                assert(
                  rect(shell).height >= 96 - tolerance,
                  "multiport space preserved",
                );
                assert(
                  parseFloat(getComputedStyle(shell).borderInlineStartWidth) >
                    parseFloat(getComputedStyle(shell).borderInlineEndWidth),
                  "accent belongs to shell",
                );
                near(
                  parseFloat(getComputedStyle(header).borderInlineStartWidth),
                  0,
                  "no nested header border",
                );
                assert(
                  subStyle.whiteSpace === (compact ? "nowrap" : "normal"),
                  "subtitle density wrapping contract",
                );
                inside(group, header, "node header content");
                if (!compact) noOverflow(sub, "comfortable subtitle");
              },
            );
          }
        }
        for (const state of ["unchecked", "checked"]) {
          run(
            `${key}/switch/${state}`,
            `<button class="pm-switch" data-state="${state}"><span class="pm-switch-thumb"></span></button>`,
            (q) => {
              const track = q(".pm-switch"),
                thumb = q(".pm-switch-thumb");
              const a = rect(track),
                b = rect(thumb),
                style = getComputedStyle(track);
              const left = (dir === "ltr") === (state === "unchecked");
              const inset = left ? b.left - a.left : a.right - b.right;
              near(
                inset,
                parseFloat(style.paddingInlineStart) +
                  parseFloat(style.borderInlineStartWidth),
                "thumb endpoint",
              );
              near(center(thumb), center(track), "thumb center");
              inside(thumb, track, "thumb");
            },
          );
        }
        for (const size of ["sm", "md", "lg"]) {
          run(
            `${key}/select/${size}`,
            `<button class="pm-select-trigger" data-slot="select-trigger" data-size="${size}"><span class="pm-select-value" data-slot="select-value">${long}</span><span class="pm-select-icon">${svg(14)}</span></button><div class="pm-select-content" style="--radix-select-trigger-width:${width}px;--radix-select-content-available-width:${width}px"><div class="pm-select-viewport"><div class="pm-select-item" data-slot="select-item"><span class="pm-select-item-indicator">${svg(14)}</span><span class="option-text">${long}</span></div></div></div>`,
            (q) => {
              const trigger = q(".pm-select-trigger"),
                popup = q(".pm-select-content"),
                viewport = q(".pm-select-viewport"),
                item = q(".pm-select-item"),
                indicator = q(".pm-select-item-indicator"),
                text = q(".option-text");
              near(rect(trigger).width, width, "trigger width");
              inside(popup, fixture, "popup");
              inside(item, viewport, "item");
              inside(text, item, "option label");
              inside(indicator, item, "indicator");
              noOverflow(viewport, "viewport");
              noOverflow(item, "item");
              assert(
                dir === "ltr"
                  ? rect(indicator).right <= rect(text).left + tolerance
                  : rect(indicator).left >= rect(text).right - tolerance,
                "indicator must precede label at inline-start",
              );
              assert(
                getComputedStyle(q(".pm-select-value")).textAlign === "start",
                "value alignment",
              );
            },
          );
        }
        // Lightweight cmdk options: no Button or CommandItem presentation classes.
        const searchRow = (label, description, rich = false) =>
          `<div role="option" cmdk-item="" class="pm-select-search-item" data-selected="false"><span class="pm-select-search-indicator">${svg(14)}</span><span class="pm-select-search-option"><span class="pm-select-search-option-label">${rich ? `<strong class="pm-typography-text" data-size="sm" data-weight="semibold">${label}</strong>` : label}</span>${description ? `<span class="pm-select-search-option-description">${description}</span>` : ""}</span></div>`;
        for (const [mode, rows] of [
          [
            "single",
            searchRow("Evergreen Distribution") +
              searchRow("Greenfield Produce"),
          ],
          [
            "detailed",
            searchRow("Apex Manufacturing", "Industry · Manufacturing") +
              searchRow("Atlas Components", "Industry · Logistics"),
          ],
          [
            "rich",
            searchRow("Harbour Foods", "Industry · Food", true) +
              searchRow("Bluewave Electronics", "Industry · Technology"),
          ],
          ["long", searchRow(long, help) + searchRow("Second option", help)],
          [
            "scroll",
            Array.from({ length: 12 }, (_, index) =>
              searchRow(`Customer ${index + 1}`, "Industry · Manufacturing"),
            ).join(""),
          ],
        ]) {
          run(
            `${key}/select/searchable/${mode}`,
            `<div class="pm-command"><div class="pm-command-list pm-select-search-list"><div cmdk-list-sizer><div class="pm-command-group"><div cmdk-group-items>${rows}</div></div></div></div></div>`,
            (q) => {
              const list = q(".pm-select-search-list");
              const group = q(".pm-command-group");
              const items = [
                ...group.querySelectorAll(".pm-select-search-item"),
              ];
              let previous;
              for (const item of items) {
                const style = getComputedStyle(item);
                const content = item.querySelector(".pm-select-search-option");
                const label = item.querySelector(
                  ".pm-select-search-option-label",
                );
                const description = item.querySelector(
                  ".pm-select-search-option-description",
                );
                const indicator = item.querySelector(
                  ".pm-select-search-indicator",
                );
                const padding = parseFloat(style.paddingBlockStart);
                const row = rect(item),
                  body = rect(content);
                assert(
                  padding > 0 && parseFloat(style.paddingBlockEnd) > 0,
                  "option has vertical breathing room",
                );
                assert(
                  body.top >= row.top + padding - tolerance &&
                    body.bottom <=
                      row.bottom -
                        parseFloat(style.paddingBlockEnd) +
                        tolerance,
                  "content fits inside padded row",
                );
                inside(label, item, "option title");
                inside(indicator, item, "selection indicator");
                assert(
                  parseFloat(getComputedStyle(label).lineHeight) >
                    parseFloat(getComputedStyle(label).fontSize),
                  "title uses normal leading",
                );
                if (description) {
                  inside(description, item, "description");
                  assert(
                    rect(description).top > rect(label).bottom,
                    "separate title and description",
                  );
                  assert(
                    parseFloat(getComputedStyle(description).lineHeight) >
                      parseFloat(getComputedStyle(description).fontSize),
                    "description uses normal leading",
                  );
                  assert(
                    row.height >
                      parseFloat(getComputedStyle(label).fontSize) +
                        parseFloat(getComputedStyle(description).fontSize) +
                        2 * padding,
                    "detailed row grows beyond single-line button",
                  );
                }
                if (previous)
                  assert(
                    rect(previous).bottom <= row.top + tolerance,
                    "adjacent rows do not overlap",
                  );
                noOverflow(item, "option");
                previous = item;
              }
              noOverflow(list, "search list");
              if (mode === "scroll") {
                assert(
                  list.scrollHeight > list.clientHeight,
                  "results remain vertically scrollable",
                );
                list.scrollTop = list.scrollHeight;
                assert(
                  rect(items.at(-1)).bottom <= rect(list).bottom + tolerance,
                  "last result reachable",
                );
              }
            },
          );
        }
        for (const availableHeight of [160, 240]) {
          const rows = Array.from({ length: 12 }, (_, index) =>
            searchRow(`Customer ${index + 1}`, "Industry · Manufacturing"),
          ).join("");
          run(
            `${key}/select/searchable/limited-height/${availableHeight}`,
            `<div class="pm-popover-content pm-popover-surface pm-select-search-content" style="--radix-popover-trigger-width:${width}px;--radix-popover-content-available-width:${width}px;--radix-popover-content-available-height:${availableHeight}px"><div class="pm-command"><div class="pm-command-input-wrapper"><div class="pm-input-wrap pm-command-input-control" data-size="md" data-has-prefix><span class="pm-input-affix pm-input-prefix">${svg(16)}</span><input class="pm-input pm-command-input" data-size="md" aria-label="Search"></div></div><div class="pm-command-list pm-select-search-list"><div cmdk-list-sizer><div class="pm-command-group"><div cmdk-group-items>${rows}</div></div></div></div></div><div class="pm-select-search-footer"><button class="pm-select-search-load-more">Show next page</button></div></div>`,
            (q) => {
              const popup = q(".pm-select-search-content"),
                list = q(".pm-select-search-list"),
                footer = q(".pm-select-search-footer"),
                input = q(".pm-command-input-wrapper");
              assert(
                rect(popup).height <= availableHeight + tolerance,
                "popover respects available height",
              );
              inside(input, popup, "search input");
              inside(list, popup, "scrollable list");
              inside(footer, popup, "paging footer");
              assert(
                rect(list).top >= rect(input).bottom - tolerance &&
                  rect(list).bottom <= rect(footer).top + tolerance,
                "list between input and paging footer",
              );
              assert(
                list.clientHeight > 0 && list.scrollHeight > list.clientHeight,
                "short popup retains a scrollable list",
              );
              list.scrollTop = list.scrollHeight;
              const last = list.querySelectorAll(".pm-select-search-item");
              assert(
                rect(last[last.length - 1]).bottom <=
                  rect(list).bottom + tolerance,
                "last result remains reachable",
              );
              near(
                popup.scrollHeight,
                popup.clientHeight,
                "normal-height popover does not need a second scrollbar",
              );
            },
          );
        }
        for (const size of ["sm", "md", "lg"]) {
          for (const iconSize of [0, 16, 24]) {
            for (const close of [false, true]) {
              for (const mode of ["title", "description", "details", "long"]) {
                const primary = `<div class="pm-toast-${mode === "description" || mode === "long" ? "description" : "title"}">${mode === "long" ? help : "Saved"}</div>`;
                const details =
                  mode === "details"
                    ? `<div class="pm-toast-details"><div class="pm-toast-description">${help}</div><div class="pm-toast-actions">${button("Review translated notification")}</div></div>`
                    : "";
                run(
                  `${key}/toast/${size}/${iconSize}/${close}/${mode}`,
                  `<div class="pm-toast" data-size="${size}" data-variant="success" data-has-icon="${Boolean(iconSize)}" data-has-close="${close}" data-has-details="${Boolean(details)}">${iconSize ? `<div class="pm-toast-icon">${svg(iconSize)}</div>` : ""}<div class="pm-toast-content"><div class="pm-toast-primary">${primary}</div>${details}</div>${close ? button("", { icon: true, classes: "pm-toast-close" }) : ""}</div>`,
                  (q) => {
                    const root = q(".pm-toast"),
                      content = q(".pm-toast-content"),
                      header = q(".pm-toast-primary"),
                      message = header.firstElementChild;
                    inside(root, fixture, "toast");
                    inside(content, root, "content");
                    noOverflow(root, "toast");
                    noOverflow(content, "content");
                    if (mode !== "long") {
                      if (iconSize)
                        near(
                          center(q(".pm-toast-icon svg")),
                          center(message),
                          "icon vs primary text",
                        );
                      if (close)
                        near(
                          center(q(".pm-toast-close")),
                          center(message),
                          "close vs primary text",
                        );
                      if (mode !== "details")
                        near(
                          center(message),
                          center(root),
                          "single message center",
                        );
                    }
                    if (close) {
                      const closeNode = q(".pm-toast-close");
                      inside(closeNode, root, "close");
                      assert(
                        dir === "ltr"
                          ? rect(closeNode).left >=
                              rect(content).right - tolerance
                          : rect(closeNode).right <=
                              rect(content).left + tolerance,
                        "close overlaps message",
                      );
                      if (mode === "long")
                        near(
                          rect(closeNode).top,
                          rect(header).top,
                          "long message close anchored at top",
                        );
                    }
                    if (details) {
                      assert(
                        rect(q(".pm-toast-details")).top >=
                          rect(header).bottom - tolerance,
                        "details overlap title",
                      );
                      inside(
                        q(".pm-toast-actions .pm-btn"),
                        q(".pm-toast-details"),
                        "action",
                      );
                      noOverflow(q(".pm-toast-actions"), "actions");
                    }
                  },
                );
              }
            }
          }
        }
        for (const align of ["start", "stretch"]) {
          run(
            `${key}/stack/${align}`,
            `<div class="pm-stack" data-direction="column" data-align="${align}">${button("Guide", { link: true })}</div>`,
            (q) => {
              const stack = q(".pm-stack"),
                action = q(".pm-btn");
              if (align === "stretch")
                near(rect(action).width, rect(stack).width, "stretched link");
              else
                assert(
                  rect(action).width < rect(stack).width - tolerance,
                  "explicit start-aligned link should be content-sized",
                );
            },
          );
        }
        const textAttrs =
          'class="pm-typography-text" data-size="md" data-color="default" data-weight="regular" data-leading="base"';
        run(
          `${key}/stack/column-composition`,
          `<div class="pm-stack" data-direction="column" data-align="stretch" data-padding="md" data-gap="sm"><div class="pm-stack" data-direction="column" data-align="stretch" data-gap="xs"><p ${textAttrs}>Form content</p>${button("Continue")}</div><div class="pm-stack" data-direction="row" data-align="start" data-gap="sm">${button("Guide", { link: true })}</div></div>`,
          (q) => {
            const root = q(".pm-stack"),
              column = q('.pm-stack > .pm-stack[data-direction="column"]'),
              row = q('.pm-stack > .pm-stack[data-direction="row"]');
            near(rect(root).width, width, "padded column width");
            const padding =
              parseFloat(getComputedStyle(root).paddingInlineStart) +
              parseFloat(getComputedStyle(root).paddingInlineEnd);
            near(
              rect(column).width,
              width - padding,
              "nested column fills padded region",
            );
            near(
              rect(row).width,
              rect(column).width,
              "nested action row fills padded region",
            );
            near(
              rect(column.querySelector(".pm-btn")).width,
              rect(column).width,
              "ordinary action stretches in default column",
            );
            assert(
              rect(row.querySelector(".pm-btn")).width <
                rect(row).width - tolerance,
              "single action in row stays content-sized",
            );
            noOverflow(root, "stack");
          },
        );
        for (const requested of [128, 480]) {
          run(
            `${key}/stack/public-width/${requested}`,
            `<div class="pm-stack" data-direction="column" data-align="stretch" data-shrink style="width:${requested}px"><p ${textAttrs}>${long}</p></div>`,
            (q) => {
              const root = q(".pm-stack");
              near(
                rect(root).width,
                Math.min(width, requested),
                "explicit width capped by host",
              );
              noOverflow(root, "bounded stack");
            },
          );
        }
        for (const size of ["sm", "md", "lg"]) {
          for (const density of ["default", "compact"]) {
            run(
              `${key}/button/native-link/${size}/${density}`,
              `<div class="pm-stack" data-direction="row" data-wrap="wrap" data-align="center" data-gap="sm">${button("Open").replace('data-size="sm"', `data-size="${size}" data-density="${density}"`)}${button("Open", { link: true }).replace('data-size="sm"', `data-size="${size}" data-density="${density}"`).replace('data-variant="link"', 'data-variant="outlined"')}</div>`,
              (q) => {
                const native = q("button.pm-btn"),
                  anchor = q("a.pm-btn");
                near(
                  rect(native).height,
                  rect(anchor).height,
                  "matching native and anchor heights",
                );
                const reference = document.createElement("div");
                reference.style.height = `var(--pm-btn-height-${density === "compact" ? "compact-" : ""}${size})`;
                fixture.append(reference);
                near(
                  rect(native).height,
                  rect(reference).height,
                  "token-sized height",
                );
                reference.remove();
                assert(
                  getComputedStyle(native).fontFamily ===
                    getComputedStyle(anchor).fontFamily,
                  "matching font family",
                );
                assert(
                  getComputedStyle(anchor).textDecorationLine === "none",
                  "outlined anchor not UA-underlined",
                );
                inside(anchor, fixture, "anchor");
              },
            );
          }
        }
        for (const tone of [
          "default",
          "muted",
          "primary",
          "success",
          "warning",
          "danger",
          "info",
        ]) {
          run(
            `${key}/icon/tone/${tone}`,
            `<div><svg class="pm-icon" data-tone="${tone}" width="16" height="16" viewBox="0 0 16 16"><path d="M2 8l4 4 8-8" stroke="currentColor" fill="none"/></svg><svg class="pm-icon" width="24" height="24" viewBox="0 0 16 16"></svg><span class="tone-reference"></span></div>`,
            (q) => {
              const glyph = q(".pm-icon[data-tone]"),
                explicit = q("svg:not([data-tone])"),
                ref = q(".tone-reference");
              const token =
                tone === "default"
                  ? "--pm-foreground"
                  : tone === "muted"
                    ? "--pm-muted-foreground"
                    : `--pm-${tone}-text`;
              ref.style.color = `hsl(var(${token}))`;
              near(rect(glyph).width, 16, "standalone SVG default size");
              near(rect(explicit).width, 24, "explicit SVG size");
              assert(
                getComputedStyle(glyph).color === getComputedStyle(ref).color,
                "semantic tone uses theme token",
              );
            },
          );
        }
        for (const preset of ["base", "text", "title", "avatar", "button"]) {
          for (const custom of [false, true]) {
            run(
              `${key}/skeleton/${preset}/${custom}`,
              `<div class="pm-stack" data-align="stretch" data-direction="column" data-gap="sm"><div class="pm-skeleton ${preset === "base" ? "" : `pm-skeleton-${preset}`}" data-slot="skeleton" aria-hidden="true" ${custom ? 'style="width:75%;height:32px"' : ""}></div></div>`,
              (q) => {
                const placeholder = q(".pm-skeleton");
                assert(
                  rect(placeholder).height > 0 && rect(placeholder).width > 0,
                  "visible placeholder without utilities",
                );
                inside(placeholder, fixture, "placeholder");
                if (custom) {
                  near(
                    rect(placeholder).width,
                    width * 0.75,
                    "explicit placeholder width",
                  );
                  near(
                    rect(placeholder).height,
                    32,
                    "explicit placeholder height",
                  );
                }
              },
            );
          }
        }
        const zone = (point, body, modifier = "") =>
          `<div data-pm-extension-point="${point}" class="pm-card-zone ${modifier}">${body}</div>`;
        const card = (
          body,
          {
            density = "compact",
            dividers = "none",
            flush = false,
            title = "",
            actions = "",
          } = {},
        ) =>
          `<div class="pm-card" data-variant="outline" data-density="${density}" data-dividers="${dividers}"><div class="pm-card-content" data-inset="none"><div class="pm-card-spatial-grid">${title || actions ? `<div class="pm-card-spatial-row pm-card-spatial-row-top">${title ? zone("top.center", `<div class="pm-card-title">${title}</div>`, "pm-card-zone-copy") : ""}${actions ? zone("top.right", actions, "pm-card-zone-actions") : ""}</div>` : ""}<div class="pm-card-spatial-row pm-card-spatial-row-middle">${zone("middle.center", body, `pm-card-zone-body${flush ? " pm-card-zone-body-flush" : ""}`)}</div></div></div></div>`;
        for (const inset of [false, true]) {
          run(
            `${key}/card/body-inset/${inset}`,
            card(`<p ${textAttrs}>${long}</p>`, {
              flush: !inset,
              title: "Card title",
            }),
            (q) => {
              const outer = q(".pm-card"),
                row = q(".pm-card-spatial-row-middle"),
                body = q(".pm-card-zone-body"),
                title = q(".pm-card-zone-copy"),
                text = q("p");
              near(
                rect(body).width,
                rect(row).width,
                "no space for absent extension zones",
              );
              const insetWidth = parseFloat(
                getComputedStyle(body).paddingInlineStart,
              );
              near(
                rect(text).width,
                rect(body).width - 2 * insetWidth,
                "body content inset",
              );
              if (inset)
                near(rect(title).left, rect(text).left, "title and body align");
              else
                near(
                  rect(body).width,
                  rect(outer).width -
                    parseFloat(getComputedStyle(outer).borderLeftWidth) -
                    parseFloat(getComputedStyle(outer).borderRightWidth),
                  "flush body fills inner card width",
                );
              noOverflow(outer, "card body");
            },
          );
        }
        run(
          `${key}/card/nested-dividers`,
          card(
            card(`<p ${textAttrs}>Nested</p>`, {
              title: "Inner card",
              dividers: "none",
            }),
            { title: "Outer card", dividers: "both" },
          ),
          (q) => {
            const outer = q(".pm-card"),
              top = outer.querySelectorAll(".pm-card-spatial-row-top");
            assert(top.length === 2, "nested rows");
            assert(
              parseFloat(getComputedStyle(top[0]).borderBottomWidth) > 0,
              "outer divider is visible",
            );
            near(
              parseFloat(getComputedStyle(top[1]).borderBottomWidth),
              0,
              "outer divider does not leak into nested Card",
            );
            noOverflow(outer, "nested card");
          },
        );
        // Mirror Radix's viewport and its immediate display:table measurement
        // wrapper, including the real Card spatial slots used in the demos.
        const scrollMarkup = (orientation, body) => {
          const vertical = orientation !== "horizontal",
            horizontal = orientation !== "vertical";
          return `<div class="pm-scroll-area" data-orientation="${orientation}" style="width:256px;${vertical ? "height:192px" : ""}"><div class="pm-scroll-area-viewport" tabindex="0" role="region" aria-label="Test scroll region" style="overflow-x:${horizontal ? "scroll" : "hidden"};overflow-y:${vertical ? "scroll" : "hidden"}"><div style="min-width:100%;display:table">${body}</div></div></div>`;
        };
        for (const orientation of ["vertical", "horizontal", "both"]) {
          const vertical = orientation !== "horizontal",
            horizontal = orientation !== "vertical";
          const cell = (label, schedule) =>
            card(
              `<div class="pm-stack" data-direction="column" data-gap="xs" data-align="center" ${schedule ? 'data-padding-block="sm"' : 'data-padding="md"'}><span class="pm-typography-text" data-size="sm" data-color="default" data-weight="regular" data-leading="base" data-nowrap>${label}</span>${schedule ? '<span class="pm-typography-text" data-size="xs" data-color="muted" data-weight="regular" data-leading="base">Scheduled</span>' : ""}</div>`,
            );
          const row = (contents) =>
            `<div class="pm-stack scroll-demo-row" data-direction="row" data-wrap="nowrap" data-align="stretch" data-gap="${orientation === "horizontal" ? "md" : "sm"}">${contents}</div>`;
          const content =
            orientation === "horizontal"
              ? row(
                  Array.from({ length: 10 }, (_, i) =>
                    cell(`Item ${i + 1}`, false),
                  ).join(""),
                )
              : orientation === "both"
                ? row(
                    Array.from(
                      { length: 5 },
                      (_, col) =>
                        `<div class="pm-stack" data-direction="column" data-align="stretch" data-gap="sm">${Array.from({ length: 5 }, (_, r) => cell(`Row ${r + 1}, Col ${col + 1}`, true)).join("")}</div>`,
                    ).join(""),
                  )
                : `<div class="pm-stack" data-direction="column" data-align="stretch" data-gap="md">${Array.from({ length: 20 }, (_, i) => `<p ${textAttrs}>Event ${i + 1}</p>`).join("")}</div>`;
          run(
            `${key}/scroll-area/${orientation}`,
            `<div class="pm-stack" data-direction="column" data-align="start">${card(scrollMarkup(orientation, content))}</div>`,
            (q) => {
              const root = q(".pm-scroll-area"),
                viewport = q(".pm-scroll-area-viewport");
              inside(root, fixture, "bounded scroll root");
              inside(viewport, root, "viewport");
              assert(
                root.clientWidth <= 256 + tolerance,
                "requested width bounded",
              );
              if (vertical) {
                near(rect(root).height, 192, "explicit height");
                assert(
                  viewport.scrollHeight > viewport.clientHeight + tolerance,
                  "vertical content can scroll",
                );
                viewport.scrollTop = viewport.scrollHeight;
                assert(viewport.scrollTop > 0, "vertical end reachable");
              }
              if (horizontal) {
                const cards = [...viewport.querySelectorAll(".pm-card")];
                assert(
                  cards.length === (orientation === "horizontal" ? 10 : 25),
                  "all demo cards present",
                );
                for (const item of cards) {
                  const label = item.querySelector("[data-nowrap]");
                  const range = document.createRange();
                  range.selectNodeContents(label);
                  const text = range.getBoundingClientRect(),
                    bounds = rect(item);
                  assert(
                    text.left >= bounds.left - tolerance &&
                      text.right <= bounds.right + tolerance,
                    `label ${label.textContent} overflows its card: card=${bounds.width}, text=${text.width}`,
                  );
                  noOverflow(item, "individual card");
                  const description = item.querySelector(
                    '[data-color="muted"]',
                  );
                  if (description)
                    near(
                      rect(description).height,
                      parseFloat(getComputedStyle(description).lineHeight),
                      "schedule description fits on one line",
                    );
                }
                const columns = [...q(".scroll-demo-row").children];
                for (let i = 1; i < columns.length; i++) {
                  const previous = rect(columns[i - 1]),
                    next = rect(columns[i]);
                  assert(
                    dir === "ltr"
                      ? previous.right < next.left
                      : previous.left > next.right,
                    "cards/columns do not overlap",
                  );
                }
                assert(
                  viewport.scrollWidth > viewport.clientWidth + tolerance,
                  "horizontal content can scroll",
                );
                viewport.scrollLeft =
                  (dir === "rtl" ? -1 : 1) * viewport.scrollWidth;
                assert(
                  Math.abs(viewport.scrollLeft) > 0,
                  "horizontal end reachable",
                );
                const last = rect(columns.at(-1)),
                  v = rect(viewport);
                assert(
                  dir === "ltr"
                    ? last.right <= v.right + tolerance
                    : last.left >= v.left - tolerance,
                  "last column is reachable without clipping",
                );
              } else {
                noOverflow(viewport, "vertical-only viewport");
              }
              viewport.focus();
              assert(
                document.activeElement === viewport,
                "actual viewport receives focus",
              );
            },
          );
        }
        run(
          `${key}/scroll-area/short-content`,
          scrollMarkup(
            "horizontal",
            `<div class="pm-stack" data-direction="row"><span ${textAttrs}>Short</span></div>`,
          ),
          (q) => {
            const viewport = q(".pm-scroll-area-viewport");
            noOverflow(
              viewport,
              "short content must not create a horizontal scrollbar",
            );
            near(
              rect(viewport.firstElementChild).width,
              viewport.clientWidth,
              "short content fills viewport",
            );
          },
        );
        for (const axis of ["horizontal", "vertical"]) {
          run(
            `${key}/scroll-area/${axis}/track-size`,
            `<div class="pm-scroll-area" style="width:120px;height:80px"><div class="pm-scroll-area-scrollbar" data-orientation="${axis}" style="position:absolute;${axis === "horizontal" ? "inset-inline:0;bottom:0" : "inset-block:0;inset-inline-end:0"}"><div class="pm-scroll-area-thumb"></div></div></div>`,
            (q) => {
              const root = q(".pm-scroll-area"),
                track = q(".pm-scroll-area-scrollbar"),
                thumb = q(".pm-scroll-area-thumb");
              const size = parseFloat(
                getComputedStyle(track).getPropertyValue(
                  "--pm-scroll-area-scrollbar-size",
                ),
              );
              near(
                axis === "horizontal" ? rect(track).height : rect(track).width,
                size,
                "track includes padding in its advertised thickness",
              );
              inside(track, root, "scrollbar track");
              inside(thumb, track, "scrollbar thumb");
            },
          );
        }
        run(
          `${key}/scroll-area/hidden-horizontal`,
          `<div class="pm-stack" data-direction="column" data-align="start">${scrollMarkup("horizontal", '<div style="width:800px">Scrollable content</div>')}</div>`,
          (q) => {
            const root = q(".pm-scroll-area"),
              viewport = q(".pm-scroll-area-viewport");
            const bar = document.createElement("div");
            bar.className =
              "pm-scroll-area-scrollbar pm-scroll-area-scrollbar--hidden";
            bar.dataset.orientation = "horizontal";
            root.append(bar);
            assert(
              getComputedStyle(bar).opacity === "0" &&
                getComputedStyle(bar).pointerEvents === "none",
              "hidden scrollbar decoration",
            );
            viewport.scrollLeft =
              (dir === "rtl" ? -1 : 1) * viewport.scrollWidth;
            assert(
              Math.abs(viewport.scrollLeft) > 0,
              "hidden bar must not disable scrolling",
            );
          },
        );
        for (const size of ["sm", "md", "lg"]) {
          const family = (node) => getComputedStyle(node).fontFamily;
          // Host font deliberately differs from component tokens, including a
          // larger font that previously won through searchable Select's shorthand.
          run(
            `${key}/form-control/${size}/typography`,
            `<div style="font-family:monospace;font-size:22px"><span ${textAttrs}>Reference</span><input class="pm-input" data-size="${size}"><textarea class="pm-textarea" data-size="${size}"></textarea><button class="pm-select-trigger" data-size="${size}">Regular</button><button class="pm-select-trigger pm-select-searchable-trigger" data-size="${size}">Searchable</button><button class="pm-select-trigger pm-select-searchable-trigger" data-size="${size}" aria-invalid="true" aria-expanded="true">Invalid</button></div>`,
            (q) => {
              const regular = q(
                  ".pm-select-trigger:not(.pm-select-searchable-trigger)",
                ),
                search = q(".pm-select-searchable-trigger"),
                invalid = q("[aria-invalid]");
              const input = q(".pm-input"),
                textarea = q(".pm-textarea"),
                reference = q(".pm-typography-text");
              for (const field of [input, textarea, regular, search, invalid]) {
                assert(
                  family(field) === family(reference),
                  "form control inherits UI Kit font, not host font",
                );
                inside(field, fixture, "form control");
              }
              near(
                parseFloat(getComputedStyle(search).fontSize),
                parseFloat(getComputedStyle(regular).fontSize),
                "searchable size matches regular size",
              );
              near(
                parseFloat(getComputedStyle(search).lineHeight),
                parseFloat(getComputedStyle(regular).lineHeight),
                "searchable line-height matches regular",
              );
              assert(
                getComputedStyle(invalid).borderColor !==
                  getComputedStyle(regular).borderColor,
                "invalid state visible",
              );
              assert(
                getComputedStyle(invalid).boxShadow !==
                  getComputedStyle(regular).boxShadow,
                "invalid expanded focus ring visible",
              );
            },
          );
          const action = (side) =>
            `<span class="pm-input-action pm-input-${side}-action">${button("", { icon: true })}</span>`;
          run(
            `${key}/input/${size}/adornments`,
            `<div class="pm-input-wrap" data-size="${size}" data-has-prefix data-has-end-action data-has-start-action data-has-suffix>${action("start")}<span class="pm-input-affix pm-input-prefix">${svg(16)}</span><input class="pm-input" data-size="${size}" value="demo"><span class="pm-input-affix pm-input-suffix">.app</span>${action("end")}</div>`,
            (q) => {
              const field = q(".pm-input"),
                style = getComputedStyle(field),
                bounds = rect(field),
                start = q(".pm-input-start-action"),
                end = q(".pm-input-end-action"),
                prefix = q(".pm-input-prefix"),
                suffix = q(".pm-input-suffix");
              for (const node of [start, end, prefix, suffix]) {
                inside(node, field, "adornment");
                near(center(node), center(field), "adornment centered");
              }
              for (const slot of [start, end]) {
                const btn = slot.firstElementChild;
                inside(btn, slot, "public Button in action slot");
                near(center(btn), center(field), "action Button centered");
                near(
                  rect(btn).width,
                  rect(slot).width,
                  "action Button slot width",
                );
              }
              assert(
                dir === "ltr"
                  ? rect(start).right <= rect(prefix).left + tolerance &&
                      rect(suffix).right <= rect(end).left + tolerance
                  : rect(start).left >= rect(prefix).right - tolerance &&
                      rect(suffix).left >= rect(end).right - tolerance,
                "same-side adornments do not overlap",
              );
              const inlineStart =
                dir === "ltr"
                  ? bounds.left + parseFloat(style.paddingInlineStart)
                  : bounds.right - parseFloat(style.paddingInlineStart);
              const inlineEnd =
                dir === "ltr"
                  ? bounds.right - parseFloat(style.paddingInlineEnd)
                  : bounds.left + parseFloat(style.paddingInlineEnd);
              assert(
                dir === "ltr"
                  ? rect(prefix).right <= inlineStart + tolerance &&
                      rect(suffix).left >= inlineEnd - tolerance
                  : rect(prefix).left >= inlineStart - tolerance &&
                      rect(suffix).right <= inlineEnd + tolerance,
                "affixes do not overlap editing text",
              );
            },
          );
          for (const variant of ["password", "search", "number"]) {
            const startAction =
              variant === "number"
                ? `<span class="pm-input-action pm-input-start-action">${button("", { icon: true, classes: "pm-number-input-step pm-number-input-step-down" })}</span>`
                : "";
            const endClasses =
              variant === "password"
                ? "pm-password-input-toggle"
                : variant === "search"
                  ? "pm-search-input-clear"
                  : "pm-number-input-step pm-number-input-step-up";
            const prefix =
              variant === "search"
                ? `<span class="pm-input-affix pm-input-prefix">${svg(16)}</span>`
                : "";
            run(
              `${key}/specialized-input/${variant}/${size}`,
              `<div class="pm-input-wrap" data-size="${size}" data-has-end-action ${startAction ? "data-has-start-action" : ""} ${prefix ? "data-has-prefix" : ""}>${startAction}${prefix}<input class="pm-input" data-size="${size}" type="${variant === "number" ? "text" : variant}" value="123"><span class="pm-input-action pm-input-end-action">${button("", { icon: true, classes: endClasses })}</span></div>`,
              (q) => {
                const field = q(".pm-input");
                for (const slot of fixture.querySelectorAll(
                  ".pm-input-action",
                )) {
                  const action = slot.firstElementChild;
                  inside(
                    action,
                    slot,
                    "specialized action inside allocated slot",
                  );
                  near(
                    center(action),
                    center(field),
                    "specialized action vertically centered",
                  );
                  near(
                    rect(action).width,
                    rect(slot).width,
                    "specialized action uses slot width",
                  );
                  inside(slot, field, "action slot inside field");
                }
                if (prefix)
                  inside(q(".pm-input-prefix"), field, "search prefix");
              },
            );
          }
        }
        for (const length of [6, 8]) {
          run(
            `${key}/otp/${length}/cell-layout`,
            `<div class="pm-stack" data-direction="column" data-align="stretch"><div class="pm-otp" role="group">${Array.from({ length }, (_, i) => `<input class="pm-input pm-otp-box" data-size="md" value="${i}">`).join("")}</div></div>`,
            (q) => {
              const otp = q(".pm-otp"),
                cells = [...otp.children];
              inside(otp, fixture, "OTP group");
              noOverflow(otp, "OTP group");
              for (const cell of cells) {
                inside(cell, otp, "OTP cell");
                near(
                  rect(cell).width,
                  rect(cells[0]).width,
                  "consistent cell width",
                );
              }
              for (let i = 1; i < cells.length; i++) {
                const a = rect(cells[i - 1]),
                  b = rect(cells[i]);
                assert(
                  b.top >= a.bottom - tolerance ||
                    (dir === "ltr"
                      ? b.left >= a.right - tolerance
                      : b.right <= a.left + tolerance),
                  "OTP cells never overlap",
                );
              }
            },
          );
        }
        run(
          `${key}/container/standalone`,
          `<div class="pm-stack" data-direction="row" data-align="center"><div class="pm-container" data-size="sm" data-padding="md"><p ${textAttrs}>${long}</p></div></div>`,
          (q) => {
            const root = q(".pm-container"),
              text = q(".pm-typography-text");
            assert(
              rect(root).width <= width + tolerance,
              "container obeys host width",
            );
            inside(text, root, "container text");
            noOverflow(root, "container");
            near(
              rect(text).width +
                parseFloat(getComputedStyle(root).paddingInlineStart) +
                parseFloat(getComputedStyle(root).paddingInlineEnd),
              rect(root).width,
              "gutters included in box",
            );
          },
        );
        for (const layout of ["fixed", "auto-fit", "balanced", "fluid"]) {
          run(
            `${key}/grid/${layout}/min-content`,
            `<div class="pm-grid" data-layout="${layout}" data-cols="2" data-gap="sm" data-align="stretch" style="--pm-grid-min-item-width:80px;--pm-grid-fluid-columns:2"><div><p ${textAttrs}>${long}</p></div><div><p ${textAttrs}>Second item</p></div></div>`,
            (q) => {
              const root = q(".pm-grid"),
                child = root.firstElementChild;
              noOverflow(root, "grid");
              noOverflow(child, "grid item");
              assert(
                rect(child).left >= rect(root).left - tolerance &&
                  rect(child).right <= rect(root).right + tolerance,
                "direct item stays in inline extent",
              );
            },
          );
        }
        run(
          `${key}/spacer/fixed-and-between`,
          `<div class="pm-stack" data-direction="column" data-align="stretch" data-gap="none"><div class="pm-stack" data-direction="row" data-align="center" data-gap="none"><span ${textAttrs}>A</span><div class="pm-spacer" data-axis="x" data-size="md" aria-hidden="true"></div><span ${textAttrs}>B</span></div><div class="pm-spacer" data-axis="y" data-size="lg" aria-hidden="true"></div><div class="pm-stack" data-direction="row" data-align="center" data-justify="between" data-gap="sm"><span ${textAttrs}>Progress</span><span ${textAttrs}>2/3</span></div></div>`,
          (q) => {
            const x = q('.pm-spacer[data-axis="x"]'),
              y = q('.pm-spacer[data-axis="y"]');
            near(
              rect(x).width,
              parseFloat(getComputedStyle(x).getPropertyValue("--pm-space-4")),
              "fixed x gap",
            );
            near(
              rect(y).height,
              parseFloat(getComputedStyle(y).getPropertyValue("--pm-space-6")),
              "fixed y gap",
            );
            const row = q('.pm-stack[data-justify="between"]'),
              first = rect(row.firstElementChild),
              last = rect(row.lastElementChild);
            const r = rect(row);
            near(
              Math.min(first.left, last.left),
              r.left,
              "group at inline edge",
            );
            near(
              Math.max(first.right, last.right),
              r.right,
              "group at opposite edge",
            );
          },
        );
        for (const mode of ["wrap", "truncate", "nowrap"]) {
          run(
            `${key}/typography/${mode}`,
            `<div class="pm-stack" data-direction="column" data-align="stretch"><p ${textAttrs} ${mode === "wrap" ? "" : `data-${mode}`}>${long}</p></div>`,
            (q) => {
              const text = q(".pm-typography-text"),
                style = getComputedStyle(text);
              if (mode === "wrap") {
                noOverflow(text, "long identifier wraps");
                assert(
                  rect(text).height > parseFloat(style.lineHeight),
                  "long identifier occupies multiple lines",
                );
              } else {
                near(
                  rect(text).height,
                  parseFloat(style.lineHeight),
                  "single-line text",
                );
                assert(
                  style.whiteSpace === "nowrap",
                  "explicit nowrap preserved",
                );
                if (mode === "truncate")
                  assert(
                    style.textOverflow === "ellipsis" &&
                      style.overflow === "hidden",
                    "ellipsis contract retained",
                  );
              }
            },
          );
        }
        run(
          `${key}/button/full-width`,
          button("Guide", { link: true, full: true }),
          (q) => near(rect(q(".pm-btn")).width, width, "full width link"),
        );
        for (const name of ["banner", "callout"]) {
          run(
            `${key}/${name}`,
            `<div class="pm-${name}" data-size="md" data-variant="info"><span class="pm-${name}-icon">${svg(16)}</span><div class="pm-${name}-body"><div class="pm-${name}-description">Message</div></div><div class="pm-${name}-actions">${button("Reconnect")}</div></div>`,
            (q) => {
              const root = q(`.pm-${name}`),
                icon = q(`.pm-${name}-icon svg`),
                body = q(`.pm-${name}-body`),
                action = q(".pm-btn");
              near(center(icon), center(body), "message and icon");
              inside(action, root, "action");
              noOverflow(root, "feedback");
              if (rect(action).top < rect(body).bottom)
                near(center(action), center(body), "same-row action");
              else
                assert(
                  rect(action).top >= rect(body).bottom - tolerance,
                  "wrapped action overlaps message",
                );
            },
          );
        }
        for (const size of ["sm", "md", "lg"]) {
          run(
            `${key}/textarea/${size}`,
            `<div class="pm-textarea-group" data-size="${size}"><div class="pm-textarea-wrapper"><textarea class="pm-textarea" data-size="${size}" rows="8" data-auto-resize></textarea><div class="pm-textarea-count">100 / 200</div></div></div>`,
            (q) => {
              const field = q("textarea"),
                count = q(".pm-textarea-count"),
                wrapper = q(".pm-textarea-wrapper");
              const style = getComputedStyle(field);
              const line = parseFloat(style.lineHeight);
              const chrome = [
                "paddingTop",
                "paddingBottom",
                "borderTopWidth",
                "borderBottomWidth",
              ].reduce((sum, k) => sum + parseFloat(style[k]), 0);
              const lines = (n) =>
                Array.from({ length: n }, (_, i) => `Line ${i + 1}`).join("\n");
              field.value = lines(1);
              resizeTextarea(field, 2, 4);
              near(
                rect(field).height,
                line * 2 + chrome,
                "minimum row height independent of native rows",
              );
              field.value = lines(3);
              resizeTextarea(field, 2, 4);
              near(
                rect(field).height,
                line * 3 + chrome,
                "content height including borders",
              );
              assert(
                field.scrollHeight <= field.clientHeight + tolerance,
                "three lines must not clip",
              );
              field.value = lines(12);
              resizeTextarea(field, 2, 4);
              near(rect(field).height, line * 4 + chrome, "maximum row height");
              assert(
                getComputedStyle(field).overflowY === "auto",
                "capped field must allow vertical scrolling",
              );
              assert(
                field.scrollHeight > field.clientHeight,
                "long content must scroll",
              );
              field.scrollTop = field.scrollHeight;
              assert(field.scrollTop > 0, "last lines must be reachable");
              const scrollTop = field.scrollTop;
              resizeTextarea(field, 2, 4);
              near(
                field.scrollTop,
                scrollTop,
                "resize should preserve scroll position",
              );
              assert(
                rect(count).top >= rect(field).bottom - tolerance,
                "counter overlaps editing surface",
              );
              near(
                dir === "ltr" ? rect(count).right : rect(count).left,
                dir === "ltr" ? rect(field).right : rect(field).left,
                "logical counter alignment",
              );
              inside(count, wrapper, "counter");
              field.value = lines(1);
              resizeTextarea(field, 2, 4);
              near(rect(field).height, line * 2 + chrome, "shrink on edit");
              field.value = lines(12);
              resizeTextarea(field, 2);
              assert(
                field.scrollHeight <= field.clientHeight + tolerance,
                "uncapped field fits all content",
              );
              field.value = "Word ".repeat(60);
              resizeTextarea(field, 1);
              const wideHeight = rect(field).height;
              wrapper.style.width = "60%";
              resizeTextarea(field, 1);
              assert(
                rect(field).height > wideHeight,
                "narrower field should grow for wrapped lines",
              );
              field.removeAttribute("data-auto-resize");
              resetTextareaResize(field);
              assert(
                !field.style.getPropertyValue("--_pm-textarea-auto-height"),
                "stale auto-resize height",
              );
              assert(
                getComputedStyle(field).resize === "vertical",
                "native resize restored",
              );
            },
          );
        }
        for (const overlay of ["dialog", "sheet"]) {
          for (const mode of [
            "headerless",
            "short-header",
            "long-header",
            "no-close",
            "footer-only",
            ...(overlay === "sheet" ? ["nested-header", "direct-title"] : []),
          ]) {
            const close = mode !== "no-close";
            const header =
              mode === "short-header" ||
              mode === "long-header" ||
              mode === "nested-header";
            const heading = `<div class="pm-${overlay}-header"><div class="pm-${overlay}-title">${mode === "long-header" ? long : "Review"}</div></div>`;
            const field = `<div class="pm-${overlay}-body"><input class="pm-input" aria-label="Search" /></div>`;
            const body =
              mode === "footer-only"
                ? `<div class="pm-${overlay}-footer">${button("Done")}</div>`
                : mode === "nested-header"
                  ? `<form>${heading}${field}</form>`
                  : `${mode === "direct-title" ? '<div class="pm-sheet-title">Review</div>' : ""}${field}`;
            const content = `${mode === "headerless" ? '<span class="sr-only">Accessible title</span>' : ""}${header && mode !== "nested-header" ? heading : ""}${body}${close ? button("", { icon: true, classes: `pm-${overlay}-close` }) : ""}`;
            // Place the overlay surface in a bounded host to exercise its actual
            // interior CSS at all three widths, independent of viewport placement.
            run(
              `${key}/${overlay}/${mode}`,
              `<div class="pm-${overlay}-content" data-size="sm" data-side="right" ${close ? "data-has-close" : ""} ${header && overlay === "dialog" ? "data-has-header" : ""} style="position:relative;inset:auto;transform:none;width:100%;max-width:none;max-height:none">${content}</div>`,
              (q) => {
                const surface = q(`.pm-${overlay}-content`);
                const target = q(
                  mode === "footer-only"
                    ? `.pm-${overlay}-footer`
                    : mode === "direct-title"
                      ? ".pm-sheet-title"
                      : `.pm-${overlay}-body`,
                );
                inside(surface, fixture, "overlay surface");
                noOverflow(surface, "overlay surface");
                inside(target, surface, "first content");
                if (close) {
                  const dismiss = q(`.pm-${overlay}-close`);
                  inside(dismiss, surface, "dismiss button");
                  assert(
                    rect(target).top >= rect(dismiss).bottom - tolerance,
                    "close overlaps content",
                  );
                  if (header && mode !== "nested-header") {
                    const title = q(`.pm-${overlay}-title`);
                    assert(
                      dir === "ltr"
                        ? rect(title).right <= rect(dismiss).left + tolerance
                        : rect(title).left >= rect(dismiss).right - tolerance,
                      "title overlaps close",
                    );
                  }
                  if (mode === "nested-header")
                    assert(
                      rect(q(".pm-sheet-header")).top >=
                        rect(dismiss).bottom - tolerance,
                      "nested header overlaps close",
                    );
                } else {
                  const before = parseFloat(
                    getComputedStyle(surface).paddingTop,
                  );
                  surface.setAttribute("data-has-close", "true");
                  assert(
                    parseFloat(getComputedStyle(surface).paddingTop) > before,
                    "only enabled close controls reserve a top row",
                  );
                  surface.removeAttribute("data-has-close");
                  near(
                    parseFloat(getComputedStyle(surface).paddingTop),
                    before,
                    "no stale close reservation",
                  );
                }
              },
            );
          }
        }
        for (const layout of ["left", "alternate"]) {
          for (const label of ["December 2026", long]) {
            run(
              `${key}/timeline/${layout}/${label === long ? "long" : "short"}`,
              `<div class="pm-timeline" data-orientation="vertical" data-layout="${layout}"><div class="pm-timeline-group"><div class="pm-timeline-group-header"><div class="pm-timeline-group-title">${label}</div></div><div class="pm-timeline-item" data-orientation="vertical" data-layout="${layout}" data-marker-size="md"><div class="pm-timeline-left"></div><div class="pm-timeline-separator"><div class="pm-timeline-dot"><div class="pm-timeline-dot-inner"></div></div></div><div class="pm-timeline-right"><div class="pm-timeline-content"><div class="pm-timeline-header"><div class="pm-timeline-title">${long}</div><div class="pm-timeline-header-actions"></div></div></div></div></div></div></div>`,
              (q) => {
                const group = q(".pm-timeline-group"),
                  title = q(".pm-timeline-group-title"),
                  header = q(".pm-timeline-group-header"),
                  marker = q(".pm-timeline-dot"),
                  content = q(".pm-timeline-content"),
                  eventTitle = q(".pm-timeline-title");
                inside(title, header, "group heading");
                inside(eventTitle, group, "event title");
                noOverflow(group, "timeline group");
                const connector = getComputedStyle(header, "::after");
                const inset = parseFloat(connector.insetInlineStart),
                  lineWidth = parseFloat(connector.inlineSize);
                const lineCenter =
                  dir === "ltr"
                    ? rect(header).left + inset + lineWidth / 2
                    : rect(header).right - inset - lineWidth / 2;
                near(
                  lineCenter,
                  rect(marker).left + rect(marker).width / 2,
                  "group connector aligns to marker",
                );
                near(
                  rect(header).bottom - parseFloat(connector.insetBlockEnd),
                  rect(marker).top,
                  "connector reaches next marker",
                );
                if (layout === "alternate")
                  near(
                    rect(title).left + rect(title).width / 2,
                    rect(header).left + rect(header).width / 2,
                    "centered alternate group title",
                  );
                else
                  near(
                    dir === "ltr" ? rect(title).left : rect(title).right,
                    dir === "ltr"
                      ? rect(eventTitle).left
                      : rect(eventTitle).right,
                    "heading aligns with event text",
                  );
              },
            );
          }
        }
        // The native-element host rules intentionally have no cascade layer.
        // This models ordinary documentation/prose styling, not !important or
        // arbitrary consumer overrides. Unrelated native elements must retain it.
        const prose = document.createElement("style");
        prose.textContent =
          ".geometry-prose kbd { background: rgb(1, 2, 3); color: rgb(4, 5, 6); border: 3px solid; padding: 8px; box-shadow: 0 0 2px; font-size: 20px; } .geometry-prose ul { padding-inline-start: 40px; margin-block-start: 18px; list-style: disc; }";
        document.head.append(prose);
        fixture.classList.add("geometry-prose");
        for (const variant of [
          "default",
          "primary",
          "secondary",
          "success",
          "warning",
          "danger",
          "info",
        ]) {
          for (const size of ["sm", "md", "lg"]) {
            run(
              `${key}/kbd/${variant}/${size}`,
              `<kbd data-slot="kbd" class="pm-kbd" data-size="${size}" data-variant="${variant}">Esc</kbd> <kbd data-slot="kbd" class="pm-kbd" data-size="${size}" data-variant="${variant}"><kbd class="pm-kbd-key">Ctrl</kbd><span class="pm-kbd-separator">+</span><kbd class="pm-kbd-key">K</kbd></kbd><kbd class="foreign-kbd">Host</kbd>`,
              (q) => {
                const [single, group] = fixture.querySelectorAll(".pm-kbd");
                const nested = group.querySelector("kbd");
                const singleStyle = getComputedStyle(single),
                  nestedStyle = getComputedStyle(nested),
                  groupStyle = getComputedStyle(group);
                assert(
                  groupStyle.backgroundColor === "rgba(0, 0, 0, 0)",
                  "shortcut wrapper has a second keycap",
                );
                near(
                  parseFloat(groupStyle.borderTopWidth),
                  0,
                  "wrapper border",
                );
                assert(
                  singleStyle.backgroundColor === nestedStyle.backgroundColor &&
                    singleStyle.color === nestedStyle.color,
                  "single and nested semantic variants differ",
                );
                const expected = document.createElement("span");
                const badge =
                  variant === "primary"
                    ? "default"
                    : variant === "danger"
                      ? "destructive"
                      : variant;
                expected.style.backgroundColor =
                  variant === "default"
                    ? "var(--pm-kbd-key-bg)"
                    : `var(--pm-badge-${badge}-bg)`;
                fixture.append(expected);
                assert(
                  singleStyle.backgroundColor ===
                    getComputedStyle(expected).backgroundColor,
                  "variant color overridden",
                );
                assert(
                  singleStyle.backgroundColor !== "rgb(1, 2, 3)",
                  "host style overrode keycap",
                );
                assert(
                  getComputedStyle(q(".foreign-kbd")).backgroundColor ===
                    "rgb(1, 2, 3)",
                  "host kbd style must remain intact",
                );
                const token =
                  size === "sm"
                    ? "--pm-text-xs"
                    : size === "lg"
                      ? "--pm-text-md"
                      : "--pm-text-sm";
                near(
                  parseFloat(singleStyle.fontSize),
                  parseFloat(singleStyle.getPropertyValue(token)),
                  "token font size",
                );
              },
            );
          }
        }
        run(
          `${key}/list/host-padding`,
          '<ul class="pm-list" data-slot="list"><li class="pm-list-item"><div class="pm-list-main">List row</div></li></ul><ul class="host-ul"><li>Host list</li></ul>',
          (q) => {
            const list = q(".pm-list"),
              style = getComputedStyle(list);
            near(
              parseFloat(style.paddingInlineStart),
              0,
              "list inline padding",
            );
            near(
              parseFloat(style.paddingInlineEnd),
              0,
              "list inline end padding",
            );
            near(parseFloat(style.marginBlockStart), 0, "list block margin");
            assert(style.listStyleType === "none", "list marker reset");
            near(
              parseFloat(getComputedStyle(q(".host-ul")).paddingInlineStart),
              40,
              "host list remains styled",
            );
          },
        );
        fixture.classList.remove("geometry-prose");
        prose.remove();
        for (const hostSize of ["16px", "24px"]) {
          run(
            `${key}/calendar/font/${hostSize}`,
            `<div style="font-size:${hostSize}"><div class="pm-calendar"><button class="pm-calendar-event">Month</button><div style="position:relative;height:60px"><button class="pm-calendar-time-event">Week/day</button></div><button class="pm-calendar-agenda-event"><span class="pm-calendar-agenda-time">10:00</span><span class="pm-calendar-agenda-title">Agenda</span></button></div></div>`,
            (q) => {
              for (const [selector, token] of [
                [".pm-calendar-event", "--pm-text-xs"],
                [".pm-calendar-time-event", "--pm-text-xs"],
                [".pm-calendar-agenda-title", "--pm-text-sm"],
                [".pm-calendar-agenda-time", "--pm-text-sm"],
              ]) {
                const style = getComputedStyle(q(selector));
                near(
                  parseFloat(style.fontSize),
                  parseFloat(style.getPropertyValue(token)),
                  selector,
                );
              }
              inside(
                q(".pm-calendar-time-event"),
                q(".pm-calendar"),
                "time event including border",
              );
            },
          );
        }
        for (const variant of ["solid", "underline"]) {
          const controls = `<button class="pm-tabs-scroll-control">${svg(16)}</button>`;
          const tabMarkup = Array.from(
            { length: 6 },
            (_, i) =>
              `<button role="tab" class="pm-tabs-trigger" data-state="${i === 0 ? "active" : "inactive"}" data-orientation="horizontal">Section ${i + 1} with a long name</button>`,
          ).join("");
          run(
            `${key}/tabs/${variant}/overflow`,
            `<div class="pm-tabs" data-orientation="horizontal"><div class="pm-tabs-strip"><div class="pm-tabs-list" data-orientation="horizontal" data-variant="${variant}" role="tablist">${tabMarkup}</div></div></div>`,
            (q) => {
              const shell = q(".pm-tabs-strip"),
                list = q(".pm-tabs-list");
              assert(
                readTabOverflow(shell, list).visible,
                "overflow not detected",
              );
              shell.insertAdjacentHTML("afterbegin", controls);
              shell.insertAdjacentHTML("beforeend", controls + controls);
              const tabs = Array.from(list.children);
              assert(
                readTabOverflow(shell, list).after &&
                  !readTabOverflow(shell, list).before,
                "wrong logical initial position",
              );
              noOverflow(shell, "navigation strip");
              for (const control of shell.querySelectorAll(
                ".pm-tabs-scroll-control",
              ))
                inside(control, shell, "scroll control");
              scrollTabs(list, 1);
              assert(
                readTabOverflow(shell, list).before,
                "forward did not scroll",
              );
              revealTab(list, tabs.at(-1));
              const last = rect(tabs.at(-1)),
                view = rect(list);
              assert(
                dir === "rtl"
                  ? last.right <= view.right + tolerance
                  : last.left >= view.left - tolerance,
                "last active tab not revealed",
              );
              revealTab(list, tabs[0]);
              assert(
                !readTabOverflow(shell, list).before,
                "reveal first did not reach logical start",
              );
              // Even with controls reserving space, expanding the host removes overflow UI.
              shell.style.inlineSize = "2000px";
              assert(
                !readTabOverflow(shell, list).visible,
                "stale controls after widening",
              );
            },
          );
          run(
            `${key}/tabs/${variant}/fit`,
            `<div class="pm-tabs-strip"><div class="pm-tabs-list" data-orientation="horizontal" data-variant="${variant}"><button class="pm-tabs-trigger">A</button><button class="pm-tabs-trigger">B</button></div></div>`,
            (q) => {
              assert(
                !readTabOverflow(q(".pm-tabs-strip"), q(".pm-tabs-list"))
                  .visible,
                "unnecessary overflow navigation",
              );
              assert(
                getComputedStyle(q(".pm-tabs-list")).maskImage === "none",
                "permanent mask hides fitting tabs",
              );
            },
          );
        }
        for (const layout of ["left", "alternate"]) {
          for (const mode of ["plain", "grouped", "virtualized"]) {
            const event = (index, leading, isLast, position) => {
              const content = `<div class="pm-timeline-content"><div class="pm-timeline-title">Event ${index}</div><div class="pm-timeline-description">${index === 0 ? long : "Short"}</div></div>`;
              return `<div class="pm-timeline-item" data-index="${index}" data-layout="${layout}" data-orientation="horizontal" data-marker-size="${["sm", "lg", "md"][index % 3]}" ${position === undefined ? "" : `style="position:absolute;top:0;inset-inline-start:${position}px;height:100%"`}><div class="pm-timeline-left">${leading ? content : ""}</div><div class="pm-timeline-separator"><div class="pm-timeline-dot"><div class="pm-timeline-dot-inner"></div></div>${isLast ? "" : '<div class="pm-timeline-connector" data-line-style="solid"></div>'}</div><div class="pm-timeline-right">${leading ? "" : content}</div></div>`;
            };
            const alt = layout === "alternate";
            const body =
              mode === "grouped"
                ? `<div class="pm-timeline-group" style="grid-column:span 2"><div class="pm-timeline-group-header"><div class="pm-timeline-group-title">First group</div></div>${event(0, alt, false)}${event(1, false, true)}</div><div class="pm-timeline-group" style="grid-column:span 1"><div class="pm-timeline-group-header"><div class="pm-timeline-group-title">Second group</div></div>${event(2, alt, true)}</div>`
                : mode === "virtualized"
                  ? `<div style="position:relative;width:600px;height:100%">${event(0, alt, false, 0)}${event(1, false, false, 200)}${event(2, alt, true, 400)}</div>`
                  : event(0, alt, false) +
                    event(1, false, false) +
                    event(2, alt, true);
            run(
              `${key}/timeline/horizontal/${layout}/${mode}`,
              `<div class="pm-timeline ${mode === "virtualized" ? "pm-timeline-virtualized" : ""}" data-orientation="horizontal" data-layout="${layout}" ${mode === "grouped" ? 'data-grouped="true"' : ""} ${mode === "virtualized" ? 'data-virtualized="true" style="height:300px"' : ""}>${body}</div>`,
              (q) => {
                const timeline = q(".pm-timeline");
                const markers = Array.from(
                  timeline.querySelectorAll(".pm-timeline-dot"),
                );
                const items = Array.from(
                  timeline.querySelectorAll(".pm-timeline-item"),
                );
                markers.forEach((marker) =>
                  near(
                    center(marker),
                    center(markers[0]),
                    "shared marker axis",
                  ),
                );
                const content = items.map((item) =>
                  item.querySelector(".pm-timeline-content"),
                );
                if (alt) {
                  for (const index of [0, 2]) {
                    const track =
                      items[index].querySelector(".pm-timeline-left");
                    assert(
                      rect(track).bottom <=
                        rect(markers[index]).top + tolerance,
                      "upper track overlaps marker",
                    );
                    if (
                      mode === "virtualized" &&
                      track.scrollHeight > track.clientHeight + tolerance
                    ) {
                      assert(
                        getComputedStyle(track).overflowY === "auto",
                        "long event cannot scroll",
                      );
                      track.scrollTop = track.scrollHeight;
                      assert(
                        track.scrollTop > 0,
                        "last event lines are unreachable",
                      );
                    }
                    assert(
                      rect(content[index]).bottom <=
                        rect(markers[index]).top + tolerance,
                      "upper content not reachable above axis",
                    );
                  }
                } else
                  assert(
                    rect(content[0]).top >= rect(markers[0]).bottom - tolerance,
                    "standard content not below axis",
                  );
                assert(
                  rect(content[1]).top >= rect(markers[1]).bottom - tolerance,
                  "second content not below axis",
                );
                assert(
                  dir === "rtl"
                    ? rect(markers[0]).left > rect(markers[1]).left
                    : rect(markers[0]).left < rect(markers[1]).left,
                  "wrong horizontal direction",
                );
                for (const connector of timeline.querySelectorAll(
                  ".pm-timeline-connector",
                ))
                  near(center(connector), center(markers[0]), "connector axis");
                if (width < 600)
                  assert(
                    timeline.scrollWidth >= 600 - tolerance,
                    "timeline cannot scroll through all columns",
                  );
              },
            );
          }
        }
        // Fixed Sidebar is a standalone application shell, not necessarily a
        // child of the Platform Topbar. The viewport is 960 x 800 in the runner.
        // Exercise explicit host offsets as well as embedded previews; the
        // latter must never use the viewport offset to position their panel.
        if (width === 640) {
          for (const position of ["fixed", "embedded"]) {
            for (const side of ["left", "right"]) {
              for (const mode of ["offcanvas", "icon", "none"]) {
                for (const state of mode === "none"
                  ? ["expanded"]
                  : ["expanded", "collapsed"]) {
                  for (const offset of ["default", "topbar", "custom"]) {
                    const override =
                      offset === "default"
                        ? ""
                        : `;--pm-sidebar-top-offset:${offset === "topbar" ? "var(--pm-topbar-height)" : "72px"}`;
                    const height =
                      position === "fixed"
                        ? "min-height:100dvh"
                        : "height:320px";
                    run(
                      `${key}/sidebar/${position}/${side}/${mode}/${state}/${offset}`,
                      `<div class="pm-sidebar-wrapper" style="${height}${override}"><aside class="pm-sidebar-root" data-position="${position}" data-side="${side}" data-variant="sidebar" data-collapsible="${mode}" data-state="${state}"><div class="pm-sidebar-gap"></div><div class="pm-sidebar-container"><div class="pm-sidebar-inner"><div class="pm-sidebar-header" data-has-icon="true"><div class="pm-sidebar-header-row"><span class="pm-sidebar-brand-icon">${svg(24)}</span><span class="pm-sidebar-brand">Plugmatica</span></div></div><div class="pm-sidebar-content"><div class="pm-sidebar-group">Navigation</div></div><div class="pm-sidebar-footer">Footer</div></div></div></aside><main class="pm-sidebar-inset">Main content</main></div>`,
                      (q) => {
                        const wrapper = q(".pm-sidebar-wrapper"),
                          panel = q(".pm-sidebar-container"),
                          gap = q(".pm-sidebar-gap"),
                          inner = q(".pm-sidebar-inner");
                        if (position === "fixed") {
                          const expected =
                            offset === "default"
                              ? 0
                              : offset === "topbar"
                                ? parseFloat(
                                    getComputedStyle(wrapper).getPropertyValue(
                                      "--pm-topbar-height",
                                    ),
                                  )
                                : 72;
                          near(
                            rect(panel).top,
                            expected,
                            "fixed sidebar top offset",
                          );
                          near(
                            rect(panel).bottom,
                            window.innerHeight,
                            "fixed sidebar reaches viewport bottom",
                          );
                          near(
                            rect(gap).height,
                            window.innerHeight - expected,
                            "fixed gap reserves matching height",
                          );
                        } else {
                          near(
                            rect(panel).top,
                            rect(wrapper).top,
                            "embedded sidebar starts at its host",
                          );
                          near(
                            rect(panel).bottom,
                            rect(wrapper).bottom,
                            "embedded sidebar fills bounded host",
                          );
                          assert(
                            getComputedStyle(gap).display === "none",
                            "embedded sidebar must not reserve a viewport gap",
                          );
                        }
                        inside(
                          q(".pm-sidebar-header"),
                          inner,
                          "header within panel",
                        );
                        inside(
                          q(".pm-sidebar-footer"),
                          inner,
                          "footer within panel",
                        );
                        near(
                          rect(q(".pm-sidebar-footer")).bottom,
                          rect(inner).bottom,
                          "footer reaches panel bottom",
                        );
                      },
                    );
                  }
                }
              }
            }
          }
        }
        // Specialised inputs: check real content space, not only outer bounds.
        for (const orientation of ["horizontal", "vertical"]) {
          run(
            `${key}/slider/${orientation}`,
            `<div class="pm-stack" data-direction="column" data-align="${orientation === "horizontal" ? "stretch" : "center"}"><span class="pm-slider" data-orientation="${orientation}"><span class="pm-slider-track" data-orientation="${orientation}"><span class="pm-slider-range" style="${orientation === "horizontal" ? "inset-inline:25% 25%" : "inset-block:25% 25%"}"></span></span><span style="position:absolute;${orientation === "horizontal" ? "inset-inline-start:50%;transform:translateX(-50%)" : "inset-block-start:50%;transform:translateY(-50%)"}"><span class="pm-slider-thumb" role="slider"></span></span></span></div>`,
            (q) => {
              const root = q(".pm-slider"),
                track = q(".pm-slider-track"),
                thumb = q(".pm-slider-thumb"),
                css = getComputedStyle(thumb);
              // The token denotes the complete visible thumb, including borders.
              near(
                rect(thumb).width,
                parseFloat(css.getPropertyValue("--pm-slider-thumb-size")),
                "thumb border-box width",
              );
              near(rect(thumb).height, rect(thumb).width, "square thumb");
              inside(track, root, "track");
              inside(thumb, root, "midpoint thumb");
              if (orientation === "horizontal")
                near(rect(root).width, width, "horizontal fills host");
              else
                assert(
                  rect(root).height > rect(root).width,
                  "vertical track length",
                );
            },
          );
        }
        const rangeInput = (value) =>
          `<div class="pm-input-wrap" data-size="md" data-has-start-action data-has-end-action><span class="pm-input-action pm-input-start-action">${button("", { icon: true, classes: "pm-number-input-step pm-number-input-step-down" })}</span><input class="pm-input pm-number-input" data-size="md" type="text" inputmode="decimal" value="${value}"><span class="pm-input-action pm-input-end-action">${button("", { icon: true, classes: "pm-number-input-step pm-number-input-step-up" })}</span></div>`;
        run(
          `${key}/number-range/readable-endpoints`,
          `<div class="pm-number-range">${rangeInput(100)}<span class="pm-number-range-separator">-</span>${rangeInput(1000)}</div>`,
          (q) => {
            const group = q(".pm-number-range"),
              fields = [...group.querySelectorAll(".pm-input-wrap")];
            noOverflow(group, "range");
            near(
              rect(fields[0]).width,
              rect(fields[1]).width,
              "equal endpoint widths",
            );
            for (const field of fields) {
              inside(field, group, "endpoint");
              const input = field.querySelector("input"),
                css = getComputedStyle(input);
              const bounds = rect(input);
              near(
                bounds.width,
                rect(field).width,
                "input fills endpoint track",
              );
              // Recent Chromium excludes inline padding from text-input clientWidth.
              // Use the rendered border box so padding is subtracted exactly once
              // on both old and new browsers (these fixtures are untransformed).
              const leftInset =
                parseFloat(css.borderLeftWidth) + parseFloat(css.paddingLeft);
              const rightInset =
                parseFloat(css.borderRightWidth) + parseFloat(css.paddingRight);
              const textLeft = bounds.left + leftInset;
              const textRight = bounds.right - rightInset;
              const editable = bounds.width - leftInset - rightInset;
              const ctx = document.createElement("canvas").getContext("2d");
              ctx.font = `${css.fontStyle} ${css.fontWeight} ${css.fontSize} ${css.fontFamily}`;
              const required = ctx.measureText(input.value).width;
              assert(
                editable >= required,
                `number text has only ${editable.toFixed(1)}px of editable space (needs ${required.toFixed(1)}px; border box ${bounds.width.toFixed(1)}px, clientWidth ${input.clientWidth}px, insets ${leftInset}px + ${rightInset}px, field ${rect(field).width.toFixed(1)}px)`,
              );
              for (const slot of field.querySelectorAll(".pm-input-action")) {
                inside(slot, field, "stepper slot");
                const slotBounds = rect(slot);
                const isLeft =
                  slot.classList.contains("pm-input-start-action") ===
                  (dir === "ltr");
                assert(
                  isLeft
                    ? slotBounds.right <= textLeft + tolerance
                    : slotBounds.left >= textRight - tolerance,
                  "stepper does not overlap editable text",
                );
              }
            }
            const separator = q(".pm-number-range-separator");
            if (width === 180) {
              for (const field of fields)
                near(
                  rect(field).width,
                  rect(group).width,
                  "stacked endpoint fills range",
                );
              assert(
                rect(separator).top >= rect(fields[0]).bottom - tolerance &&
                  rect(fields[1]).top >= rect(separator).bottom - tolerance,
                "narrow endpoints stack around separator",
              );
            } else {
              near(
                center(fields[0]),
                center(fields[1]),
                "wide endpoints share row",
              );
              const [first, last] =
                dir === "ltr" ? fields : fields.slice().reverse();
              assert(
                rect(first).right <= rect(separator).left + tolerance &&
                  rect(separator).right <= rect(last).left + tolerance,
                "separator has its own track between endpoints",
              );
            }
          },
        );
        for (const count of [3, 10]) {
          run(
            `${key}/rate/${count}`,
            `<div class="pm-stack" data-direction="column" data-align="stretch"><div class="pm-rate" role="radiogroup">${Array.from({ length: count }, (_, i) => `<button type="button" class="pm-rate-star ${i < 2 ? "pm-rate-star-active" : ""}"><svg class="pm-rate-star-inner" width="24" height="24" viewBox="0 0 24 24"><path d="M12 2L15 9H22L17 14L19 22L12 17L5 22L7 14L2 9H9Z" fill="${i < 2 ? "currentColor" : "none"}" stroke="currentColor"/></svg></button>`).join("")}</div></div>`,
            (q) => {
              const root = q(".pm-rate"),
                stars = [...root.children];
              noOverflow(root, "rating");
              for (const star of stars) {
                inside(star, root, "rating button");
                inside(star.firstElementChild, star, "star glyph");
                near(rect(star).width, rect(star).height, "square hit area");
              }
              if (width === 180 && count === 10)
                assert(
                  rect(stars.at(-1)).top > rect(stars[0]).top,
                  "long scale wraps",
                );
              const luminance = (color) => {
                const channels = color
                  .match(/\d+(?:\.\d+)?/g)
                  .slice(0, 3)
                  .map(Number)
                  .map((v) => v / 255)
                  .map((v) =>
                    v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4,
                  );
                return (
                  channels[0] * 0.2126 +
                  channels[1] * 0.7152 +
                  channels[2] * 0.0722
                );
              };
              const empty = getComputedStyle(stars[2]).color;
              assert(
                empty !== getComputedStyle(stars[0]).color,
                "empty outline distinct from selected star",
              );
              for (const surface of [
                "--pm-background",
                "--pm-card",
                "--pm-popover",
              ]) {
                const probe = document.createElement("span");
                probe.style.backgroundColor = `hsl(var(${surface}))`;
                root.append(probe);
                const a = luminance(empty),
                  b = luminance(getComputedStyle(probe).backgroundColor);
                probe.remove();
                assert(
                  (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05) >= 3,
                  `empty star outline contrast against ${surface}`,
                );
              }
            },
          );
        }
        run(
          `${key}/color-picker/trigger`,
          `<div class="pm-color-picker"><button class="pm-color-picker-trigger"><div class="pm-color-picker-swatch" style="background-color:#2563eb"></div><span class="pm-color-picker-value">#2563eb</span></button></div>`,
          (q) => {
            const trigger = q(".pm-color-picker-trigger"),
              swatch = q(".pm-color-picker-swatch"),
              css = getComputedStyle(swatch);
            inside(trigger, q(".pm-color-picker"), "color trigger");
            near(
              rect(swatch).width,
              parseFloat(css.getPropertyValue("--pm-color-picker-swatch-size")),
              "swatch includes border",
            );
            near(rect(swatch).height, rect(swatch).width, "square swatch");
            near(center(swatch), center(trigger), "swatch centered");
            inside(q(".pm-color-picker-value"), trigger, "hex text");
          },
        );
        run(
          `${key}/color-picker/popup`,
          `<div style="--radix-popover-content-available-width:${width}px;--radix-popover-content-available-height:220px"><div class="pm-popover-content pm-popover-surface pm-color-picker-content"><div class="pm-color-picker-grid">${Array.from({ length: 80 }, () => '<button class="pm-color-picker-preset" style="background:#2563eb"></button>').join("")}</div><div class="pm-color-picker-custom-row"><input class="pm-input pm-color-picker-hex-input" value="#2563eb"><input type="color" class="pm-color-picker-native-input" value="#2563eb"></div></div></div>`,
          (q) => {
            const popup = q(".pm-color-picker-content"),
              grid = q(".pm-color-picker-grid"),
              row = q(".pm-color-picker-custom-row"),
              native = q(".pm-color-picker-native-input");
            assert(
              rect(popup).width <= width + tolerance,
              "popup respects available width",
            );
            noOverflow(popup, "color popup");
            noOverflow(grid, "preset grid");
            noOverflow(row, "custom row");
            near(
              rect(native).width,
              rect(native).height,
              "native swatch square",
            );
            for (const preset of grid.children)
              near(rect(preset).width, rect(preset).height, "preset square");
            popup.scrollTop = popup.scrollHeight;
            assert(
              rect(row).bottom <= rect(popup).bottom + tolerance,
              "custom controls reachable",
            );
          },
        );
        const calendar = (title) =>
          `<div class="pm-date-calendar"><div class="pm-date-calendar-header">${button("", { icon: true })}<div class="pm-date-calendar-title">${title}</div>${button("", { icon: true })}</div><div class="pm-date-calendar-grid"><div class="pm-date-calendar-header-row">${["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => `<div class="pm-date-calendar-day-header">${day}</div>`).join("")}</div>${Array.from({ length: 6 }, (_, week) => `<div class="pm-date-calendar-week">${Array.from({ length: 7 }, (_, day) => `<div class="pm-date-calendar-cell"><button class="pm-date-calendar-day">${((week * 7 + day) % 31) + 1}</button></div>`).join("")}</div>`).join("")}</div></div>`;
        for (const range of [false, true]) {
          run(
            `${key}/date-picker/popup/${range}`,
            `<div style="--radix-popover-content-available-width:${width}px;--radix-popover-content-available-height:240px;font-family:serif;font-size:20px"><div class="pm-popover-content pm-popover-surface pm-date-picker-content ${range ? "pm-range-picker-content" : ""}">${range ? `<div class="pm-range-picker-panels">${calendar("September 2026")}${calendar("October 2026")}</div><div class="pm-date-picker-actions">${button("OK")}</div>` : calendar("September 2026")}</div></div>`,
            (q) => {
              const popup = q(".pm-date-picker-content"),
                calendars = [...popup.querySelectorAll(".pm-date-calendar")];
              assert(
                rect(popup).width <= width + tolerance,
                "calendar popup respects available width",
              );
              noOverflow(popup, "calendar popup");
              for (const panel of calendars) {
                noOverflow(panel, "calendar panel");
                for (const day of panel.querySelectorAll(
                  ".pm-date-calendar-day",
                )) {
                  inside(day, day.parentElement, "calendar day");
                  near(
                    parseFloat(getComputedStyle(day).fontSize),
                    parseFloat(
                      getComputedStyle(day).getPropertyValue("--pm-text-sm"),
                    ),
                    "calendar day token font",
                  );
                }
              }
              if (range) {
                if (width <= 320)
                  assert(
                    rect(calendars[1]).top > rect(calendars[0]).bottom,
                    "range panels stack in available space",
                  );
                else
                  near(
                    rect(calendars[0]).top,
                    rect(calendars[1]).top,
                    "range panels share row",
                  );
                popup.scrollTop = popup.scrollHeight;
                assert(
                  rect(q(".pm-date-picker-actions")).bottom <=
                    rect(popup).bottom + tolerance,
                  "range confirmation reachable",
                );
              }
            },
          );
        }
        for (const mode of ["single", "wrapped", "disabled"]) {
          run(
            `${key}/command/${mode}`,
            `<div class="pm-command"><div class="pm-command-list"><div class="pm-command-group"><div role="option" class="pm-command-item" data-color="destructive" data-disabled="${mode === "disabled"}"><span class="pm-command-item-leading">${svg(16)}</span><span class="pm-command-item-label">${mode === "wrapped" ? long : "Delete account"}</span><span class="pm-command-item-trailing"><span class="pm-command-shortcut">Ctrl+D</span></span></div></div></div></div>`,
            (q) => {
              const row = q(".pm-command-item"),
                label = q(".pm-command-item-label"),
                leading = q(".pm-command-item-leading"),
                trailing = q(".pm-command-item-trailing");
              noOverflow(row, "command row");
              for (const element of [label, leading, trailing])
                inside(element, row, "command slot");
              const css = getComputedStyle(row);
              assert(
                parseFloat(css.lineHeight) > parseFloat(css.fontSize),
                "normal command leading",
              );
              near(center(leading), center(row), "leading icon center");
              near(center(trailing), center(row), "shortcut center");
              assert(
                dir === "ltr"
                  ? rect(leading).right <= rect(label).left + tolerance &&
                      rect(label).right <= rect(trailing).left + tolerance
                  : rect(leading).left >= rect(label).right - tolerance &&
                      rect(label).left >= rect(trailing).right - tolerance,
                "slots follow writing direction",
              );
              if (mode === "wrapped")
                assert(
                  rect(label).height > parseFloat(css.lineHeight),
                  "long label wraps",
                );
              if (mode === "disabled")
                assert(Number(css.opacity) < 1, "disabled command dimmed");
            },
          );
        }
        for (const component of ["cascader", "tree-select"]) {
          run(
            `${key}/${component}/trigger`,
            `<div class="pm-${component}" style="font-family:serif;font-size:20px"><button class="pm-${component}-trigger"><span class="pm-${component}-value">${long}</span>${svg(16)}</button></div>`,
            (q) => {
              const root = q(`.pm-${component}`),
                trigger = q("button"),
                label = q(`.pm-${component}-value`),
                css = getComputedStyle(trigger);
              near(rect(trigger).width, width, "trigger fills host");
              inside(trigger, root, "trigger");
              inside(label, trigger, "label");
              noOverflow(trigger, "trigger");
              assert(
                css.fontFamily === getComputedStyle(fixture).fontFamily,
                "uses shared control font",
              );
            },
          );
        }
        run(
          `${key}/tree-select/popup`,
          `<div style="--radix-popover-content-available-width:${width}px;--radix-popover-content-available-height:180px"><div class="pm-popover-content pm-popover-surface pm-tree-select-content">${Array.from({ length: 20 }, (_, i) => `<div>Node ${i}</div>`).join("")}</div></div>`,
          (q) => {
            const popup = q(".pm-tree-select-content");
            assert(rect(popup).width <= width + tolerance, "tree popup width");
            assert(rect(popup).height <= 180 + tolerance, "tree popup height");
            popup.scrollTop = popup.scrollHeight;
            assert(
              rect(popup.lastElementChild).bottom <=
                rect(popup).bottom + tolerance,
              "last node reachable",
            );
          },
        );
        run(
          `${key}/cascader/popup`,
          `<div style="--radix-popover-content-available-width:${width}px;--radix-popover-content-available-height:180px"><div class="pm-popover-content pm-popover-surface pm-cascader-menus">${Array.from({ length: 3 }, () => `<div class="pm-cascader-menu">${Array.from({ length: 15 }, (_, i) => `<button class="pm-cascader-item"><span>Destination ${i}</span>${svg(16)}</button>`).join("")}</div>`).join("")}</div></div>`,
          (q) => {
            const popup = q(".pm-cascader-menus");
            assert(
              rect(popup).width <= width + tolerance,
              "cascader popup width",
            );
            assert(
              rect(popup).height <= 180 + tolerance,
              "cascader popup height",
            );
            const menu = popup.firstElementChild;
            assert(
              menu.scrollHeight > menu.clientHeight,
              "menu vertical scrolling",
            );
            menu.scrollTop = menu.scrollHeight;
            assert(
              rect(menu.lastElementChild).bottom <=
                rect(menu).bottom + tolerance,
              "last option reachable",
            );
            if (popup.scrollWidth > popup.clientWidth) {
              popup.scrollLeft =
                dir === "rtl" ? -popup.scrollWidth : popup.scrollWidth;
              assert(
                Math.abs(popup.scrollLeft) > 0,
                "horizontal scrolling available",
              );
            }
          },
        );
        run(
          `${key}/time-picker/range`,
          `<div class="pm-time-range-picker"><div class="pm-time-picker"><button class="pm-select-trigger pm-time-picker-trigger"><span class="pm-select-value">09:00</span></button></div><span class="pm-time-range-separator">–</span><div class="pm-time-picker"><button class="pm-select-trigger pm-time-picker-trigger"><span class="pm-select-value">17:00</span></button></div></div>`,
          (q) => {
            const group = q(".pm-time-range-picker"),
              fields = [...group.querySelectorAll(".pm-time-picker")];
            noOverflow(group, "time range");
            for (const field of fields) inside(field, group, "time input");
            if (width <= 320)
              assert(
                rect(fields[1]).top >= rect(fields[0]).bottom,
                "narrow time range stacks",
              );
            else
              near(
                center(fields[0]),
                center(fields[1]),
                "wide time range shares row",
              );
          },
        );
        run(
          `${key}/time-picker/popup`,
          `<div style="--radix-select-trigger-width:640px;--radix-select-content-available-width:${width}px;--radix-select-content-available-height:180px"><div class="pm-select-content pm-time-picker-content"><div class="pm-select-viewport"><div class="pm-select-item">09:00</div></div></div></div>`,
          (q) => {
            const popup = q(".pm-time-picker-content");
            assert(
              rect(popup).width <= width + tolerance,
              "time popup respects available width",
            );
            noOverflow(popup, "time popup");
          },
        );
        run(
          `${key}/mentions/rows`,
          `<div class="pm-mentions"><textarea class="pm-textarea"></textarea><div class="pm-mentions-popover"><ul class="pm-mentions-list"><li class="pm-mentions-item">${long}</li><li class="pm-mentions-item" data-selected="true">Next option</li></ul></div></div>`,
          (q) => {
            const popup = q(".pm-mentions-popover"),
              row = q(".pm-mentions-item"),
              css = getComputedStyle(row);
            assert(
              rect(popup).width <= width + tolerance,
              "mentions popup width",
            );
            noOverflow(row, "mentions row");
            assert(
              parseFloat(css.lineHeight) > parseFloat(css.fontSize),
              "mentions normal leading",
            );
            near(
              parseFloat(getComputedStyle(q("ul")).paddingInlineStart),
              0,
              "native list reset",
            );
          },
        );
        // Managed fields: the real label/control wrappers, rather than a
        // synthetic row that omits help, errors and extension content.
        for (const layout of ["vertical", "horizontal"]) {
          for (const message of ["", help]) {
            const actions = button("Save") + button("Reset");
            run(
              `${key}/form/${layout}/${message ? "error" : "help"}`,
              `<form class="pm-form pm-form-${layout}"><div class="pm-form-fields"><div class="pm-form-item pm-form-field-wrapped"><div class="pm-form-field-label-group"><label class="pm-form-label">${long}</label></div><div class="pm-form-field-body"><input class="pm-input" value="Northwind"/><p class="pm-form-description">${help}</p>${message ? `<p class="pm-form-message" role="alert">${message}</p>` : ""}</div></div></div><div class="pm-form-actions">${actions}</div></form>`,
              (q) => {
                const form = q("form"),
                  field = q(".pm-form-item"),
                  label = q(".pm-form-field-label-group"),
                  body = q(".pm-form-field-body"),
                  input = q("input"),
                  description = q(".pm-form-description");
                for (const node of [label, body, input, description])
                  inside(node, field, "field content");
                noOverflow(form, "form");
                noOverflow(body, "control column");
                near(
                  rect(input).width,
                  rect(body).width,
                  "input fills control column",
                );
                assert(
                  rect(description).top >= rect(input).bottom - tolerance,
                  "help is below input",
                );
                if (message)
                  assert(
                    rect(q(".pm-form-message")).top >=
                      rect(description).bottom - tolerance,
                    "error is below help",
                  );
                if (layout === "horizontal" && width > 448) {
                  near(rect(label).top, rect(body).top, "label/control row");
                  assert(
                    dir === "ltr"
                      ? rect(label).right <= rect(body).left + tolerance
                      : rect(label).left >= rect(body).right - tolerance,
                    "horizontal logical columns",
                  );
                } else
                  assert(
                    rect(body).top >= rect(label).bottom - tolerance,
                    "stacked label",
                  );
                const footer = q(".pm-form-actions"),
                  [save, reset] = footer.children;
                assert(
                  parseFloat(getComputedStyle(footer).columnGap) > 0,
                  "action spacing",
                );
                inside(save, footer, "save action");
                inside(reset, footer, "reset action");
              },
            );
          }
        }
        // SettingsSection uses CardPrimitive (not the semantic spatial Card).
        run(
          `${key}/settings-section/heading-footer`,
          `<section class="pm-settings-section"><div class="pm-card" data-variant="default" data-density="default" data-dividers="footer"><div class="pm-card-header"><div><div class="pm-card-title"><h2>${long}</h2></div><div class="pm-card-description">${help}</div></div></div><div class="pm-card-content">Settings</div><div class="pm-card-footer">${button("Advanced notification settings")} ${button("Save")}</div></div></section>`,
          (q) => {
            const section = q(".pm-settings-section"),
              heading = q("h2"),
              title = q(".pm-card-title"),
              footer = q(".pm-card-footer"),
              action = footer.firstElementChild,
              label = action.querySelector(".pm-btn-label");
            noOverflow(section, "settings section");
            near(
              parseFloat(getComputedStyle(heading).fontSize),
              parseFloat(getComputedStyle(title).fontSize),
              "heading inherits card title size",
            );
            near(
              parseFloat(getComputedStyle(heading).marginBlockStart),
              0,
              "no browser heading margin",
            );
            inside(action, footer, "footer action");
            inside(label, action, "long action label");
          },
        );
        // A long filename and error must not push file actions off the row.
        run(
          `${key}/upload/rows`,
          `<div class="pm-upload"><div class="pm-upload-select"><button type="button" class="pm-upload-dropzone"><span class="pm-upload-dropzone-label">Choose files</span><span class="pm-upload-dropzone-hint">${help}</span></button></div><div class="pm-upload-list"><div class="pm-upload-list-item"><svg class="pm-upload-file-icon" viewBox="0 0 16 16"></svg><div class="pm-upload-list-item-content"><div class="pm-upload-list-item-heading"><span class="pm-upload-list-item-name">${long}.pdf</span><span class="pm-upload-status" data-status="error">Error</span></div><div class="pm-upload-error">${long}</div></div><div class="pm-upload-list-item-actions">${button("", { icon: true })}</div></div></div></div>`,
          (q) => {
            const upload = q(".pm-upload"),
              row = q(".pm-upload-list-item"),
              error = q(".pm-upload-error");
            near(
              rect(q(".pm-upload-dropzone")).width,
              width,
              "dropzone fills host",
            );
            noOverflow(upload, "upload");
            noOverflow(error, "long file error");
            inside(q(".pm-upload-list-item-actions"), row, "file actions");
            inside(error, row, "error content");
          },
        );
        // Transfer panel height includes its borders; empty content is bounded
        // and both panels remain reachable in stacked and side-by-side modes.
        const transferPanel = (title) =>
          `<div class="pm-transfer-list"><div class="pm-transfer-list-header"><span class="pm-transfer-list-title">${title}</span><span class="pm-transfer-list-count">123</span></div><div class="pm-transfer-list-body"><div class="pm-transfer-empty">${long}</div></div></div>`;
        run(
          `${key}/transfer/panels`,
          `<div class="pm-transfer">${transferPanel("Available")}<div class="pm-transfer-actions">${button("", { icon: true, classes: "pm-transfer-action" })}${button("", { icon: true, classes: "pm-transfer-action" })}</div>${transferPanel("Assigned")}</div>`,
          (q) => {
            const transfer = q(".pm-transfer"),
              panels = [...transfer.querySelectorAll(".pm-transfer-list")],
              actions = q(".pm-transfer-actions");
            noOverflow(transfer, "transfer");
            for (const panel of panels) {
              inside(panel, transfer, "panel");
              const body = panel.querySelector(".pm-transfer-list-body"),
                empty = body.firstElementChild,
                count = panel.querySelector(".pm-transfer-list-count");
              near(
                rect(panel).height,
                parseFloat(getComputedStyle(panel).height),
                "panel border-box height",
              );
              noOverflow(empty, "empty text");
              assert(
                body.scrollHeight <= body.clientHeight + tolerance,
                "empty state fits body",
              );
              assert(
                rect(count).height >=
                  parseFloat(getComputedStyle(count).lineHeight) - tolerance,
                "count has normal leading",
              );
            }
            if (width <= 544) {
              assert(
                rect(actions).top >= rect(panels[0]).bottom - tolerance &&
                  rect(panels[1]).top >= rect(actions).bottom - tolerance,
                "panels stack",
              );
            } else {
              near(center(panels[0]), center(panels[1]), "panels share row");
              near(center(actions), center(panels[0]), "arrows centered");
            }
          },
        );
        // Real Radix title/description tags, not div substitutes. Native h2/p
        // margins must never affect an overlay without preflight.
        for (const overlay of ["dialog", "sheet"]) {
          const title = `<h2 class="pm-${overlay}-title">Review settings</h2>`;
          const description = `<p class="pm-${overlay}-description">Confirm the local sample before applying changes.</p>`;
          const heading = `<div class="pm-${overlay}-header">${overlay === "dialog" ? `<div>${title}${description}</div>` : title + description}</div>`;
          const footer = `<div class="pm-${overlay}-footer">${button("Cancel")}${button(long)}${button("Save")}</div>`;
          run(
            `${key}/${overlay}/native-heading-and-long-footer`,
            `<div class="pm-${overlay}-content" data-size="sm" data-side="right" data-has-header data-has-close style="position:relative;inset:auto;transform:none;width:100%;max-width:none;max-height:none">${heading}<div class="pm-${overlay}-body"><input class="pm-input" aria-label="Name"></div>${footer}${button("", { icon: true, classes: `pm-${overlay}-close` })}</div>`,
            (q) => {
              const surface = q(`.pm-${overlay}-content`),
                header = q(`.pm-${overlay}-header`),
                h = q("h2"),
                p = q("p"),
                actions = q(`.pm-${overlay}-footer`);
              near(
                parseFloat(getComputedStyle(h).marginBlockStart),
                0,
                "native heading margin start",
              );
              near(
                parseFloat(getComputedStyle(h).marginBlockEnd),
                0,
                "native heading margin end",
              );
              near(
                parseFloat(getComputedStyle(p).marginBlockEnd),
                0,
                "native description margin end",
              );
              inside(h, header, "heading");
              inside(p, header, "description");
              noOverflow(surface, "surface");
              noOverflow(actions, "footer");
              for (const action of actions.children) {
                const label = action.querySelector(".pm-btn-label");
                inside(action, actions, "footer action");
                inside(label, action, "action label");
                noOverflow(label, "label text");
                assert(
                  rect(action).height >=
                    parseFloat(getComputedStyle(action).minHeight) - tolerance,
                  "button minimum height",
                );
              }
              const [cancel, wrap, save] = actions.children;
              near(
                rect(cancel).height,
                rect(save).height,
                "ordinary action height",
              );
              assert(
                rect(wrap).height > rect(save).height,
                "long action grows rather than clips",
              );
            },
          );
        }
        run(
          `${key}/dialog/accessible-title-without-utilities`,
          `<div class="pm-dialog-content" data-has-close style="position:relative;inset:auto;transform:none;width:100%;max-width:none;max-height:none"><h2 class="pm-dialog-accessible-title">Search workflows</h2><div class="pm-dialog-body"><input class="pm-input" aria-label="Search"></div>${button("", { icon: true, classes: "pm-dialog-close" })}</div>`,
          (q) => {
            const title = q("h2"),
              css = getComputedStyle(title);
            assert(
              css.position === "absolute",
              "accessible heading is visually hidden",
            );
            assert(
              rect(title).width <= 1 + tolerance &&
                rect(title).height <= 1 + tolerance,
              "accessible heading occupies no visible space",
            );
            assert(
              rect(q("input")).top >=
                rect(q(".pm-dialog-close")).bottom - tolerance,
              "close clearance remains",
            );
          },
        );
        // The Radix available width may be much less than the browser viewport.
        // Test the available dimensions, direct SVG icons and the reachable end.
        const menuRows = `${Array.from({ length: 12 }, (_, i) => `<div class="pm-dropdown-menu-item">${svg(24)}${i === 0 ? long : `Action ${i}`}<span class="pm-dropdown-menu-shortcut">Ctrl+K</span></div>`).join("")}<div class="pm-dropdown-menu-item pm-dropdown-menu-item-with-indicator"><span class="pm-dropdown-menu-item-indicator">${svg(12)}</span>Show archived</div>`;
        run(
          `${key}/dropdown-menu/collision-rows`,
          `<div style="--radix-dropdown-menu-content-available-width:${width}px;--radix-dropdown-menu-content-available-height:180px;font-family:serif;font-size:24px;line-height:2"><div class="pm-dropdown-menu-content" role="menu"><div class="pm-dropdown-menu-label">Customer actions</div>${menuRows}</div></div>`,
          (q) => {
            const menu = q(".pm-dropdown-menu-content"),
              rows = [...menu.querySelectorAll(".pm-dropdown-menu-item")];
            assert(
              rect(menu).width <= width + tolerance,
              "menu honors available width",
            );
            assert(
              rect(menu).height <= 180 + tolerance,
              "menu honors available height",
            );
            noOverflow(menu, "menu");
            const icon = rows[0].firstElementChild;
            near(rect(icon).width, 16, "direct icon normalization");
            near(rect(icon).height, 16, "direct icon height");
            for (const row of rows) {
              noOverflow(row, "menu row");
              const css = getComputedStyle(row);
              assert(
                css.boxSizing === "border-box",
                "row height includes its padding",
              );
              assert(
                css.fontFamily.includes(
                  getComputedStyle(fixture).fontFamily.split(",")[0],
                ),
                "menu uses UI font",
              );
            }
            menu.scrollTop = menu.scrollHeight;
            assert(
              rect(rows.at(-1)).bottom <= rect(menu).bottom + tolerance,
              "last option reachable",
            );
            const check = rows.at(-1).firstElementChild;
            near(center(check), center(rows.at(-1)), "check centered in row");
          },
        );
        for (const kind of ["popover", "tooltip"]) {
          const surface =
            kind === "popover"
              ? "pm-popover-content pm-popover-surface"
              : "pm-tooltip-content";
          run(
            `${key}/${kind}/collision-long-content`,
            `<div style="--radix-${kind}-content-available-width:${width}px;--radix-popover-content-available-height:180px;font-family:serif;font-size:24px"><div class="${surface}" data-slot="${kind}-content">${long}</div></div>`,
            (q) => {
              const content = q(`[data-slot="${kind}-content"]`);
              assert(
                rect(content).width <= width + tolerance,
                "content honors available width",
              );
              noOverflow(content, "long text");
              assert(
                getComputedStyle(content).fontFamily ===
                  getComputedStyle(fixture).fontFamily,
                "surface uses UI font",
              );
            },
          );
        }
        // Feedback actions must remain readable in both direct and public Stack
        // compositions, without relying on demo utilities or a browser reset.
        for (const name of ["callout", "banner"]) {
          for (const nested of [false, true]) {
            const actions = button(long) + button("Details");
            const actionContent = nested
              ? `<div class="pm-stack" data-direction="row" data-align="start" data-wrap="wrap" data-gap="sm">${actions}</div>`
              : actions;
            run(
              `${key}/${name}/start-stack-long-action/${nested}`,
              `<div class="pm-stack" data-direction="column" data-align="start" style="font-family:serif"><div class="pm-${name}" data-size="md" data-variant="info"><div class="pm-${name}-icon">${svg(16)}</div><div class="pm-${name}-body"><div class="pm-${name}-title">Review</div><div class="pm-${name}-description">${help}</div></div><div class="pm-${name}-actions">${actionContent}</div></div></div>`,
              (q) => {
                const root = q(`.pm-${name}`),
                  body = q(`.pm-${name}-body`),
                  actionGroup = q(`.pm-${name}-actions`),
                  action = q(".pm-btn"),
                  label = q(".pm-btn-label");
                near(rect(root).width, width, "notice fills available width");
                noOverflow(root, "notice");
                noOverflow(body, "message");
                noOverflow(actionGroup, "action group");
                inside(action, actionGroup, "long action");
                inside(label, action, "long action label");
                noOverflow(label, "long label text");
                near(
                  center(q(`.pm-${name}-icon`)),
                  center(body),
                  "icon and message center",
                );
                assert(
                  getComputedStyle(root).fontFamily ===
                    getComputedStyle(fixture).fontFamily,
                  "notice uses UI font",
                );
              },
            );
          }
        }
        // EmptyState is also the ErrorState surface. Long ordered actions must
        // remain readable and keep the compact/normal button heights as minima.
        for (const state of ["empty", "error"]) {
          run(
            `${key}/${state}-state/long-labels`,
            `<div class="pm-empty-state ${state === "error" ? "pm-error-state" : ""}" data-size="lg" style="font-size:24px"><div class="pm-empty-state-body"><div class="pm-empty-state-icon">${svg(16)}</div><div class="pm-empty-state-title">${long}</div><div class="pm-empty-state-description">${help}</div><div class="pm-empty-state-actions">${button(long)}${button("Retry")}</div></div></div>`,
            (q) => {
              const root = q(".pm-empty-state"),
                actions = q(".pm-empty-state-actions"),
                title = q(".pm-empty-state-title"),
                label = q(".pm-btn-label");
              noOverflow(root, "state");
              noOverflow(title, "title");
              noOverflow(actions, "actions");
              inside(q(".pm-btn"), actions, "action");
              inside(label, q(".pm-btn"), "label");
              noOverflow(label, "label");
              assert(
                rect(q(".pm-btn")).height >=
                  parseFloat(getComputedStyle(q(".pm-btn")).minHeight) -
                    tolerance,
                "action minimum height",
              );
            },
          );
        }
        // The ring's declared size includes its border, and neighboring text
        // cannot compress it along the horizontal flex axis.
        for (const size of ["sm", "md", "lg"]) {
          run(
            `${key}/spinner/${size}/flex-size`,
            `<div class="pm-stack" data-direction="row" data-align="center" data-gap="sm"><span class="pm-spinner" data-size="${size}"></span><p style="min-inline-size:0;overflow-wrap:anywhere;margin:0">${long}</p></div><div style="position:absolute;width:var(--pm-spinner-size-${size})"></div>`,
            (q) => {
              const ring = q(".pm-spinner"),
                reference = fixture.lastElementChild;
              near(rect(ring).width, rect(reference).width, "ring diameter");
              near(rect(ring).height, rect(reference).width, "ring height");
              noOverflow(fixture, "spinner row");
            },
          );
        }
        for (const diameter of [48, 80]) {
          run(
            `${key}/progress/circular/${diameter}/flex-size`,
            `<div class="pm-stack" data-direction="row" data-align="center" data-gap="sm"><div class="pm-progress pm-progress-circular" style="--pm-progress-size:${diameter}px"><svg viewBox="0 0 100 100"><circle class="pm-progress-track-circle" cx="50" cy="50"/><circle class="pm-progress-indicator-circle" cx="50" cy="50"/></svg><div class="pm-progress-value-overlay">75%</div></div><p style="min-inline-size:0;overflow-wrap:anywhere;margin:0">${long}</p></div>`,
            (q) => {
              const ring = q(".pm-progress-circular");
              near(rect(ring).width, diameter, "requested diameter");
              near(rect(ring).height, diameter, "requested height");
              inside(q(".pm-progress-value-overlay"), ring, "overlay");
              noOverflow(fixture, "progress row");
            },
          );
        }
        // Check compact counters, icon/dot geometry and Avatar sizing in a
        // UI Kit row with a large host font. These are positive contracts too.
        for (const size of ["sm", "md", "lg"]) {
          run(
            `${key}/badge/${size}/geometry`,
            `<div style="font-family:serif;font-size:24px" class="pm-stack" data-direction="row" data-align="center" data-wrap="wrap"><span class="pm-badge" data-size="${size}" data-variant="default" data-compact="true">3</span><span class="pm-badge" data-size="${size}" data-variant="success" data-has-indicator="true"><span class="pm-badge-indicator" data-indicator="dot"></span>Connected</span></div>`,
            (q) => {
              const count = q("[data-compact]"),
                status = q("[data-has-indicator]"),
                indicator = q(".pm-badge-indicator");
              near(rect(count).width, rect(count).height, "circular count");
              near(center(status), center(indicator), "indicator alignment");
              inside(indicator, status, "dot");
              assert(
                getComputedStyle(status).fontFamily ===
                  getComputedStyle(fixture).fontFamily,
                "badge uses UI font",
              );
            },
          );
        }
        for (const size of ["sm", "md", "lg", "xl"]) {
          run(
            `${key}/avatar/${size}/geometry`,
            `<div class="pm-stack" data-direction="row" data-align="center" data-gap="sm" style="font-family:serif"><div class="pm-avatar" data-size="${size}" data-shape="circle"><div class="pm-avatar-fallback">AM</div></div><p style="min-inline-size:0;overflow-wrap:anywhere;margin:0">${long}</p></div><div style="position:absolute;width:var(--pm-avatar-size-${size})"></div>`,
            (q) => {
              const avatar = q(".pm-avatar"),
                reference = fixture.lastElementChild;
              near(rect(avatar).width, rect(reference).width, "avatar width");
              near(rect(avatar).height, rect(reference).width, "avatar height");
              inside(q(".pm-avatar-fallback"), avatar, "fallback");
              assert(
                getComputedStyle(avatar).fontFamily ===
                  getComputedStyle(fixture).fontFamily,
                "avatar uses UI font",
              );
              noOverflow(fixture, "avatar row");
            },
          );
        }
        run(
          `${key}/avatar/list-leading`,
          `<ul class="pm-list" data-slot="list" data-density="default" data-variant="outline"><li class="pm-list-item"><div class="pm-list-main"><span class="pm-list-leading"><div class="pm-avatar" data-size="md" data-shape="circle"><div class="pm-avatar-fallback">AM</div></div></span><span class="pm-list-copy"><span class="pm-list-heading"><span class="pm-list-title">Alex Morgan</span></span><span class="pm-list-description">alex@example.com</span></span><span class="pm-list-trailing">Member</span></div></li></ul>`,
          (q) => {
            const avatar = q(".pm-avatar"),
              leading = q(".pm-list-leading"),
              copy = q(".pm-list-copy"),
              row = q(".pm-list-main");
            inside(avatar, leading, "avatar fits public List slot");
            inside(copy, row, "member details");
            noOverflow(row, "member row");
            if (dir === "ltr")
              assert(
                rect(avatar).right <= rect(copy).left + tolerance,
                "avatar does not overlap name",
              );
            else
              assert(
                rect(avatar).left >= rect(copy).right - tolerance,
                "RTL avatar does not overlap name",
              );
          },
        );
        run(
          `${key}/separator/stretch`,
          `<div class="pm-stack" data-direction="row" data-align="center" data-gap="sm"><div style="height:48px">Left</div><div class="pm-separator" data-orientation="vertical" data-stretch></div><div style="height:28px">Right</div></div><div class="pm-separator" data-orientation="horizontal"></div>`,
          (q) => {
            const vertical = q('[data-orientation="vertical"]'),
              horizontal = q('[data-orientation="horizontal"]');
            near(
              rect(vertical).height,
              rect(vertical.parentElement).height,
              "stretched separator",
            );
            near(rect(horizontal).width, width, "horizontal separator width");
          },
        );
        // Toast queue: constrain a viewport to a small height in the same
        // manner as a short screen. All persistent notifications remain reachable.
        const toastRow = (i) =>
          `<li class="pm-toast" data-size="md" data-has-icon="false" data-has-close="true" data-has-details="false"><div class="pm-toast-content"><div class="pm-toast-primary"><div class="pm-toast-title">Notification ${i}</div></div></div>${button("", { icon: true, classes: "pm-toast-close" })}</li>`;
        run(
          `${key}/toast/persistent-queue`,
          `<ol class="pm-toast-viewport" style="position:relative;inset:auto;width:100%;max-width:100%;max-height:150px">${Array.from({ length: 10 }, (_, i) => toastRow(i + 1)).join("")}</ol>`,
          (q) => {
            const viewport = q(".pm-toast-viewport"),
              first = viewport.firstElementChild,
              last = viewport.lastElementChild;
            assert(
              viewport.scrollHeight > viewport.clientHeight,
              "persistent queue overflows bounded viewport",
            );
            assert(
              getComputedStyle(viewport).overflowY === "auto",
              "queue permits vertical scroll",
            );
            assert(
              rect(first).top >= rect(viewport).top - tolerance,
              "first toast starts in viewport",
            );
            viewport.scrollTop = viewport.scrollHeight;
            assert(
              rect(last).bottom <= rect(viewport).bottom + tolerance,
              "last toast reachable",
            );
            inside(
              last.querySelector(".pm-toast-close"),
              last,
              "last dismiss control",
            );
          },
        );
        run(
          `${key}/toast/stack-long-action`,
          `<div class="pm-toast" data-size="md" data-has-icon="false" data-has-close="true" data-has-details="true"><div class="pm-toast-content"><div class="pm-toast-primary"><div class="pm-toast-title">Saved</div></div><div class="pm-toast-details"><div class="pm-toast-actions"><div class="pm-stack" data-direction="row" data-wrap="wrap" data-gap="sm">${button(long)}${button("Retry")}</div></div></div></div>${button("", { icon: true, classes: "pm-toast-close" })}</div>`,
          (q) => {
            const root = q(".pm-toast"),
              actions = q(".pm-toast-actions"),
              action = q(".pm-toast-actions .pm-btn"),
              label = action.querySelector(".pm-btn-label");
            noOverflow(root, "toast");
            noOverflow(actions, "actions");
            inside(action, actions, "long action");
            inside(label, action, "action label");
            noOverflow(label, "action text");
          },
        );
        // Shell contracts: these roots must retain usable inline width without
        // a styled host; long action content must be reachable and readable.
        run(
          `${key}/page-header/start-stack`,
          `<div class="pm-stack" data-direction="column" data-align="start"><div class="pm-page-header"><div class="pm-page-header-copy"><h1 class="pm-page-header-title">Review records</h1><p class="pm-page-header-description">${help}</p></div><div class="pm-page-header-actions pm-stack" data-direction="row" data-wrap="wrap" data-align="center" data-gap="sm">${button(long)}${button("Cancel")}</div></div></div>`,
          (q) => {
            const header = q(".pm-page-header"),
              group = q(".pm-page-header-actions"),
              action = q(".pm-btn"),
              label = q(".pm-btn-label");
            near(rect(header).width, width, "header fills available width");
            noOverflow(header, "header");
            noOverflow(group, "actions");
            inside(action, group, "long action");
            inside(label, action, "long label");
            noOverflow(label, "action text");
          },
        );
        run(
          `${key}/panel/long-action`,
          `<div class="pm-panel"><div class="pm-panel-spatial-grid"><div class="pm-panel-spatial-row pm-panel-spatial-row-top"><div class="pm-panel-zone pm-panel-zone-title" data-pm-extension-point="top.center"><h2 class="pm-panel-title">Review records</h2></div><div class="pm-panel-zone pm-panel-zone-actions" data-pm-extension-point="top.right">${button(long)}</div></div><div class="pm-panel-spatial-row pm-panel-spatial-row-bottom"><div class="pm-panel-zone pm-panel-footer" data-pm-extension-point="bottom.center">${button(long)}</div></div></div></div>`,
          (q) => {
            const panel = q(".pm-panel");
            noOverflow(panel, "panel");
            for (const zone of panel.querySelectorAll(
              ".pm-panel-zone-actions,.pm-panel-footer",
            )) {
              const action = zone.querySelector(".pm-btn"),
                label = action.querySelector(".pm-btn-label");
              noOverflow(zone, "zone");
              inside(action, zone, "action");
              inside(label, action, "label");
              noOverflow(label, "action text");
            }
          },
        );
        run(
          `${key}/collapsible/long-trigger`,
          `<div class="pm-collapsible">${button(long, { classes: "pm-collapsible-trigger" })}<div class="pm-collapsible-content">${help}</div></div>`,
          (q) => {
            const root = q(".pm-collapsible"),
              action = q(".pm-btn"),
              label = q(".pm-btn-label");
            noOverflow(root, "disclosure");
            inside(action, root, "trigger");
            inside(label, action, "label");
            noOverflow(label, "trigger text");
          },
        );
        run(
          `${key}/accordion/standalone-font`,
          `<div class="pm-accordion" style="font-size:24px;font-family:serif"><div class="pm-accordion-item"><h3 class="pm-accordion-header"><button class="pm-accordion-trigger" data-state="closed">${long}<span class="pm-accordion-chevron">${svg(16)}</span></button></h3></div></div>`,
          (q) => {
            const trigger = q(".pm-accordion-trigger");
            assert(
              getComputedStyle(trigger).fontFamily ===
                getComputedStyle(fixture).fontFamily,
              "accordion uses UI font",
            );
            noOverflow(trigger, "trigger");
            inside(q(".pm-accordion-chevron"), trigger, "chevron");
          },
        );
        run(
          `${key}/tabs/start-stack`,
          `<div class="pm-stack" data-direction="column" data-align="start"><div class="pm-tabs" data-orientation="horizontal"><div class="pm-tabs-strip"><div class="pm-tabs-list" data-orientation="horizontal" data-variant="solid"><button class="pm-tabs-trigger">Overview</button><button class="pm-tabs-trigger">Settings</button></div></div><div class="pm-tabs-content">Panel content</div></div></div>`,
          (q) => {
            near(rect(q(".pm-tabs")).width, width, "tabs fill available width");
            inside(q(".pm-tabs-strip"), q(".pm-tabs"), "strip");
          },
        );
        run(
          `${key}/toolbar/long-action`,
          `<div class="pm-toolbar">${button(long, { classes: "pm-toolbar-item" })}<div class="pm-toolbar-group">${button("Bold", { classes: "pm-toolbar-item" })}${button("Italic", { classes: "pm-toolbar-item" })}</div></div>`,
          (q) => {
            const root = q(".pm-toolbar"),
              action = q(".pm-btn"),
              label = q(".pm-btn-label");
            noOverflow(root, "toolbar");
            inside(action, root, "long action");
            inside(label, action, "label");
            noOverflow(label, "action text");
          },
        );
        run(
          `${key}/nav-menu/logical-indent`,
          `<ul class="pm-nav-root"><li class="pm-nav-item"><button class="pm-nav-item-main"><span class="pm-nav-item-label">Projects</span><span class="pm-nav-item-arrow" data-open="false">${svg(16)}</span></button><ul class="pm-nav-sublist"><li><button class="pm-nav-item-main"><span class="pm-nav-item-label">Nested project</span></button></li></ul></li></ul>`,
          (q) => {
            const sub = q(".pm-nav-sublist"),
              computed = getComputedStyle(sub),
              arrow = q(".pm-nav-item-arrow");
            assert(
              parseFloat(computed.marginInlineStart) > 0 &&
                parseFloat(computed.paddingInlineStart) > 0,
              "nested logical indentation",
            );
            near(parseFloat(computed.marginInlineEnd), 0, "no opposite margin");
            near(
              parseFloat(computed.paddingInlineEnd),
              0,
              "no opposite padding",
            );
            if (dir === "rtl")
              assert(
                new DOMMatrixReadOnly(getComputedStyle(arrow).transform).a < 0,
                "closed RTL arrow points inline-end",
              );
            noOverflow(q(".pm-nav-root"), "nav");
          },
        );
        for (const variant of ["floating", "inset"]) {
          run(
            `${key}/sidebar/fixed-${variant}-rail`,
            `<div class="pm-sidebar-wrapper" style="width:640px"><aside class="pm-sidebar-root" data-position="fixed" data-side="left" data-variant="${variant}" data-collapsible="icon" data-state="collapsed"><div class="pm-sidebar-gap"></div><div class="pm-sidebar-container"><div class="pm-sidebar-inner"><div class="pm-sidebar-header" data-has-icon="true"><div class="pm-sidebar-header-row"><span class="pm-sidebar-brand-icon">${svg(24)}</span><span class="pm-sidebar-brand">Plugmatica</span></div></div><div class="pm-sidebar-content">Navigation</div></div></div></aside><main class="pm-sidebar-inset">Main content</main></div>`,
            (q) => {
              const gap = q(".pm-sidebar-gap"),
                panel = q(".pm-sidebar-container");
              near(
                rect(gap).width,
                rect(panel).width,
                "rail reserves painted panel width",
              );
              inside(q(".pm-sidebar-inner"), panel, "panel surface");
            },
          );
        }
        run(
          `${key}/sidebar/bounded-embedded`,
          `<div class="pm-sidebar-wrapper" data-bounded style="height:160px;width:640px"><aside class="pm-sidebar-root" data-position="embedded" data-side="left" data-variant="floating" data-collapsible="none" data-state="expanded"><div class="pm-sidebar-gap"></div><div class="pm-sidebar-container"><div class="pm-sidebar-inner"><div class="pm-sidebar-header"><div class="pm-sidebar-header-row"><span class="pm-sidebar-brand-icon">${svg(24)}</span><span class="pm-sidebar-brand">${long}</span></div></div><div class="pm-sidebar-content"><div style="height:420px">Navigation</div></div><div class="pm-sidebar-footer">Footer</div></div></div></aside><main class="pm-sidebar-inset"><div style="height:420px;flex:none">Main content</div></main></div>`,
          (q) => {
            const panel = q(".pm-sidebar-container"),
              inner = q(".pm-sidebar-inner"),
              row = q(".pm-sidebar-header-row"),
              brand = q(".pm-sidebar-brand"),
              inset = q(".pm-sidebar-inset");
            near(rect(panel).height, 160, "embedded panel height");
            inside(inner, panel, "floating inner");
            inside(brand, row, "brand text fits header");
            near(
              rect(q(".pm-sidebar-footer")).bottom,
              rect(inner).bottom,
              "footer stays at bottom",
            );
            assert(
              inset.scrollHeight > inset.clientHeight &&
                getComputedStyle(inset).overflowY === "auto",
              "main content scrolls in bounded shell",
            );
          },
        );
        run(
          `${key}/typography/formatting`,
          `<p class="pm-typography-text" data-size="md" data-weight="bold" data-italic data-underline data-text-align="center">Formatting preview</p>`,
          (q) => {
            const computed = getComputedStyle(q("p"));
            assert(
              computed.fontStyle === "italic" &&
                computed.textDecorationLine.includes("underline") &&
                computed.textAlign === "center",
              "explicit public formatting",
            );
          },
        );
        // Data-display and bounded workspace compositions: keep fixture DOM close
        // to the shipped component structures, with no scanned utility classes.
        for (const axis of ["horizontal", "vertical"]) {
          const panel = (label) =>
            `<div class="pm-resizable-panel" style="flex:1 1 0%"><div class="pm-stack" data-direction="row" data-align="center" data-justify="center" data-grow data-shrink>${label}</div></div>`;
          run(
            `${key}/resizable/${axis}`,
            `<div class="pm-stack" data-direction="column" data-shrink style="height:200px"><div class="pm-resizable-group" data-panel-group-direction="${axis}">${panel("Files")}<div class="pm-resizable-handle" data-direction="${axis}" role="separator" aria-orientation="${axis === "horizontal" ? "vertical" : "horizontal"}"><div class="pm-resizable-grip">${svg(10)}</div></div>${panel("Preview")}</div></div>`,
            (q) => {
              const group = q(".pm-resizable-group"),
                handle = q(".pm-resizable-handle"),
                grip = q(".pm-resizable-grip");
              const panels = [...group.querySelectorAll(".pm-resizable-panel")];
              near(rect(group).height, 200, "bounded group height");
              near(rect(group).width, width, "group width");
              assert(
                getComputedStyle(group).flexDirection ===
                  (axis === "horizontal" ? "row" : "column"),
                "group direction",
              );
              for (const p of panels) {
                inside(p, group, "panel");
                assert(
                  getComputedStyle(p).display === "flex",
                  "panel owns flex layout",
                );
              }
              near(
                rect(grip).left + rect(grip).width / 2,
                rect(handle).left + rect(handle).width / 2,
                "grip inline center",
              );
              near(center(grip), center(handle), "grip block center");
              assert(
                getComputedStyle(grip).boxSizing === "border-box",
                "grip border-inclusive size",
              );
              near(
                rect(grip).width,
                parseFloat(getComputedStyle(grip).width),
                "grip width",
              );
            },
          );
        }
        for (const size of ["sm", "md", "lg"]) {
          run(
            `${key}/stepper/vertical-${size}`,
            `<ol class="pm-stepper" data-direction="vertical" data-size="${size}">${["Details", "Review"].map((label, i) => `<li class="pm-stepper-item" data-status="${i === 0 ? "completed" : "active"}"><div class="pm-stepper-control"><div class="pm-stepper-header"><span class="pm-stepper-icon-container">${i + 1}</span></div><div class="pm-stepper-content"><span class="pm-stepper-title">${label}</span><span class="pm-stepper-description">${help}</span></div></div>${i === 0 ? '<div class="pm-stepper-connector"></div>' : ""}</li>`).join("")}</ol>`,
            (q) => {
              const icon = q(".pm-stepper-icon-container"),
                connector = q(".pm-stepper-connector");
              near(
                rect(connector).left + rect(connector).width / 2,
                rect(icon).left + rect(icon).width / 2,
                "connector stays on marker axis in both directions",
              );
              noOverflow(q(".pm-stepper"), "stepper");
            },
          );
        }
        run(
          `${key}/description-list/fixed-label`,
          `<dl class="pm-description-list" data-orientation="horizontal" data-fixed-label="true"><div class="pm-description-list-item"><dt class="pm-description-list-label">Account identifier</dt><dd class="pm-description-list-value"><span>https://identity.example.org/realms/plugmatica</span></dd></div></dl>`,
          (q) => {
            const label = q("dt"),
              item = q(".pm-description-list-item"),
              value = q("dd");
            assert(
              getComputedStyle(label).boxSizing === "border-box",
              "fixed label width includes its padding",
            );
            inside(label, item, "label");
            inside(value, item, "value");
            noOverflow(item, "metadata row");
            if (width > 384)
              assert(
                rect(label).width <= rect(item).width / 2 + tolerance,
                "label leaves room for value",
              );
          },
        );
        run(
          `${key}/data-table/loading-grid`,
          `<div class="pm-datatable-container pm-datatable-main-container"><div class="pm-datatable-grid-view"><div class="pm-datatable-grid-loading">${Array.from({ length: 3 }, () => '<div class="pm-skeleton pm-datatable-grid-loading-item"></div>').join("")}</div></div></div>`,
          (q) => {
            const root = q(".pm-datatable-container"),
              grid = q(".pm-datatable-grid-loading");
            noOverflow(root, "table root");
            noOverflow(grid, "loading grid");
            for (const card of grid.children)
              inside(card, grid, "loading card");
          },
        );
        run(
          `${key}/data-table/cell-box`,
          `<div class="pm-datatable-container pm-datatable-main-container"><div class="pm-datatable-viewport"><table class="pm-datatable" style="width:360px;--pm-datatable-columns:180px 180px"><thead class="pm-datatable-header"><tr class="pm-datatable-row"><th class="pm-datatable-header-cell">Customer</th><th class="pm-datatable-header-cell">Status</th></tr></thead><tbody class="pm-datatable-body"><tr class="pm-datatable-row"><td class="pm-datatable-cell">Atlas Corporation</td><td class="pm-datatable-cell">Active</td></tr></tbody></table></div></div>`,
          (q) => {
            const root = q(".pm-datatable-container"),
              viewport = q(".pm-datatable-viewport"),
              th = q("th"),
              td = q("td");
            inside(viewport, root, "viewport");
            assert(
              getComputedStyle(th).boxSizing === "border-box" &&
                getComputedStyle(td).boxSizing === "border-box",
              "cells include padding",
            );
            near(
              rect(th).width,
              rect(td).width,
              "header and body column width",
            );
            if (width < 360)
              assert(
                viewport.scrollWidth > viewport.clientWidth,
                "wide columns remain scrollable",
              );
          },
        );
        run(
          `${key}/list/narrow-actions`,
          `<ul class="pm-list" data-slot="list" data-variant="default" data-density="default"><li class="pm-list-item"><div class="pm-list-main"><div class="pm-list-copy"><div class="pm-list-heading"><span class="pm-list-title">${long}</span></div></div></div><div class="pm-list-actions">${button("View")}${button("Edit")}</div></li></ul>`,
          (q) => {
            const root = q(".pm-list"),
              actions = q(".pm-list-actions");
            assert(
              getComputedStyle(actions).boxSizing === "border-box",
              "actions include inset padding",
            );
            inside(actions, root, "action group");
            noOverflow(root, "list");
            for (const b of actions.children) inside(b, actions, "action");
          },
        );
        run(
          `${key}/calendar/month-header-tracks`,
          `<div class="pm-calendar" style="height:220px"><div class="pm-calendar-body"><div class="pm-calendar-month-view"><div class="pm-calendar-grid-shell"><div class="pm-calendar-header-row">${["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag", "Sonntag"].map((label) => `<div class="pm-calendar-header-cell">${label}</div>`).join("")}</div><div class="pm-calendar-grid">${Array.from({ length: 7 }, (_, i) => `<div class="pm-calendar-day-cell"><span class="pm-calendar-day-number">${i + 1}</span></div>`).join("")}</div></div></div></div></div>`,
          (q) => {
            const header = q(".pm-calendar-header-row"),
              grid = q(".pm-calendar-grid");
            near(rect(header).width, rect(grid).width, "same grid width");
            [...header.children].forEach((cell, i) => {
              near(
                rect(cell).left,
                rect(grid.children[i]).left,
                "matching weekday and day start",
              );
              near(
                rect(cell).width,
                rect(grid.children[i]).width,
                "matching weekday and day width",
              );
            });
            noOverflow(header, "weekday header");
          },
        );
        run(
          `${key}/kbd/wrapped-keys`,
          `<div class="pm-stack" data-direction="column" style="width:${width}px"><kbd class="pm-kbd" data-slot="kbd" data-size="md" data-wrap="true"><kbd class="pm-kbd-key">ExtraordinarilyLongShortcutName</kbd><span class="pm-kbd-separator">+</span><kbd class="pm-kbd-key">SecondLongShortcutName</kbd></kbd></div>`,
          (q) => {
            const root = q(".pm-kbd");
            assert(
              getComputedStyle(root).flexWrap === "wrap",
              "explicit wrapped shortcut reflows",
            );
            noOverflow(root, "wrapped shortcut");
            for (const keycap of root.querySelectorAll("kbd"))
              inside(keycap, root, "wrapped key");
          },
        );
        run(
          `${key}/tree/long-label`,
          `<div class="pm-tree" role="tree" style="font-size:var(--pm-text-sm)"><div class="pm-tree-node" style="--pm-tree-node-level:2" role="treeitem"><span class="pm-tree-switcher" data-expanded="false">${svg(16)}</span><span class="pm-tree-content"><span class="pm-tree-icon">${svg(16)}</span><span class="pm-tree-label">${long}</span></span></div></div>`,
          (q) => {
            const root = q(".pm-tree"),
              node = q(".pm-tree-node");
            inside(q(".pm-tree-content"), node, "tree content");
            inside(q(".pm-tree-label"), node, "tree label");
            noOverflow(root, "tree");
            assert(
              getComputedStyle(q(".pm-tree-label")).textOverflow === "ellipsis",
              "long labels truncate",
            );
          },
        );
        // Batch 12: current/open states, scoped keyboard focus and Data Viz composition.
        for (const position of ["start", "end"]) {
          run(
            `${key}/accordion/${position}`,
            `<div class="pm-accordion" data-chevron-position="${position}"><div class="pm-accordion-item"><h3 class="pm-accordion-header"><button class="pm-accordion-trigger" data-state="open" aria-expanded="true">Open section${svg(16).replace("<svg ", '<svg class="pm-accordion-chevron" ')}</button></h3><div class="pm-accordion-content"><div class="pm-accordion-content-inner">${help}</div></div></div><div class="pm-accordion-item"><h3 class="pm-accordion-header"><button class="pm-accordion-trigger" data-state="closed" aria-expanded="false">Closed section${svg(16).replace("<svg ", '<svg class="pm-accordion-chevron" ')}</button></h3></div></div>`,
            (q) => {
              const open = q('[data-state="open"]'),
                closed = q('[data-state="closed"]'),
                icon = q(".pm-accordion-chevron"),
                text = document.createRange();
              text.selectNode(open.firstChild);
              const label = text.getBoundingClientRect();
              const iconBefore =
                dir === "ltr"
                  ? rect(icon).right <= label.left + tolerance
                  : rect(icon).left >= label.right - tolerance;
              assert(
                iconBefore === (position === "start"),
                "chevron is on the requested logical side",
              );
              assert(
                Number(getComputedStyle(open).fontWeight) >
                  Number(getComputedStyle(closed).fontWeight),
                "expanded header has stronger weight",
              );
              assert(
                getComputedStyle(open).backgroundColor !==
                  getComputedStyle(closed).backgroundColor,
                "expanded header has a distinct surface",
              );
              near(center(icon), center(open), "chevron centered");
              noOverflow(q(".pm-accordion"), "accordion");
              if (position === "start") {
                const content = q(".pm-accordion-content-inner"),
                  style = getComputedStyle(content);
                const edge =
                  dir === "ltr"
                    ? rect(content).left + parseFloat(style.paddingLeft)
                    : rect(content).right - parseFloat(style.paddingRight);
                near(
                  edge,
                  dir === "ltr" ? label.left : label.right,
                  "body aligns with start-chevron label",
                );
              }
            },
          );
        }
        run(
          `${key}/breadcrumb/current-emphasis`,
          `<nav class="pm-breadcrumb" data-breadcrumb-short><ol class="pm-breadcrumb-list"><li class="pm-breadcrumb-item"><a class="pm-breadcrumb-link" href="#home"><span class="pm-breadcrumb-label">Home</span></a></li><li class="pm-breadcrumb-separator">${svg(12)}</li><li class="pm-breadcrumb-item"><span class="pm-breadcrumb-page" aria-current="page"><span class="pm-breadcrumb-label">Overview</span></span></li></ol></nav>`,
          (q) => {
            const current = q('[aria-current="page"]'),
              link = q(".pm-breadcrumb-link");
            assert(
              Number(getComputedStyle(current).fontWeight) >
                Number(getComputedStyle(link).fontWeight),
              "current location is more prominent than ancestor link",
            );
            near(
              center(current),
              center(link),
              "emphasis preserves common center line",
            );
            noOverflow(q(".pm-breadcrumb-list"), "breadcrumb");
          },
        );
        run(
          `${key}/sidebar/focusable-scope`,
          `<div class="pm-sidebar-wrapper" data-slot="sidebar-wrapper" tabindex="0" aria-keyshortcuts="Control+B Meta+B"><div class="pm-sidebar-inset">Workspace</div></div>`,
          (q) => {
            const scope = q(".pm-sidebar-wrapper");
            scope.focus();
            assert(
              document.activeElement === scope,
              "shortcut scope can receive focus",
            );
            scope.blur();
          },
        );
        run(
          `${key}/data-viz/stat/start-aligned`,
          `<div class="pm-stack" data-direction="column" data-align="start"><div class="pm-data-viz-stat" data-variant="panel" data-size="md"><div class="pm-data-viz-stat-content"><div class="pm-data-viz-stat-main"><div class="pm-data-viz-stat-header"><div class="pm-data-viz-stat-heading"><span class="pm-data-viz-stat-icon">${svg(14)}</span><span class="pm-data-viz-stat-label">Orders</span></div></div><div class="pm-data-viz-stat-value-row"><div class="pm-data-viz-stat-value">12,486</div></div><div class="pm-data-viz-stat-progress"><div class="pm-data-viz-stat-progress-meta"><span>${long}</span><span>99.8%</span></div><div class="pm-data-viz-stat-progress-track"><span class="pm-data-viz-stat-progress-value" style="width:99.8%"></span></div></div></div></div></div></div>`,
          (q) => {
            const stat = q(".pm-data-viz-stat"),
              icon = q(".pm-data-viz-stat-icon"),
              meta = q(".pm-data-viz-stat-progress-meta");
            near(
              rect(stat).width,
              rect(q(".pm-stack")).width,
              "contained Stat fills available width",
            );
            assert(
              getComputedStyle(icon).boxSizing === "border-box",
              "icon includes border",
            );
            near(rect(icon).width, rect(icon).height, "icon remains square");
            noOverflow(meta, "long progress label");
            noOverflow(stat, "stat");
          },
        );
        for (const side of ["left", "right"]) {
          run(
            `${key}/data-viz/composition/${side}`,
            `<div class="pm-stack" data-direction="column" data-align="start"><div class="pm-data-viz-composition-viewport"><div class="pm-data-viz-composition-layout" data-position="${side}"><div class="pm-data-viz-composition-chart"><div class="pm-data-viz-composition-chart-frame" style="height:180px"></div></div><div class="pm-data-viz-composition-legend" role="list"><div class="pm-data-viz-composition-legend-item" role="listitem"><span class="pm-data-viz-composition-legend-swatch"></span><span class="pm-data-viz-composition-legend-label">Long category description</span><span class="pm-data-viz-composition-legend-value">12,486</span></div></div></div></div></div>`,
            (q) => {
              const root = q(".pm-data-viz-composition-viewport"),
                plot = q(".pm-data-viz-composition-chart"),
                legend = q(".pm-data-viz-composition-legend");
              near(
                rect(root).width,
                width,
                "chart viewport fills available space",
              );
              if (width <= 320) {
                near(rect(plot).width, width, "narrow plot keeps full width");
                assert(
                  rect(legend).top >= rect(plot).bottom - tolerance,
                  "legend follows plot in narrow layout",
                );
              } else {
                assert(
                  side === "left"
                    ? rect(legend).right <= rect(plot).left + tolerance
                    : rect(legend).left >= rect(plot).right - tolerance,
                  "wide legend preserves requested physical side in RTL/LTR",
                );
              }
              inside(legend, root, "legend fits");
              inside(plot, root, "plot fits");
              noOverflow(root, "composition");
            },
          );
        }
        run(
          `${key}/data-viz/short-state`,
          `<div class="pm-data-viz-state" data-state="loading" role="status" style="height:96px;min-height:96px"><span class="pm-data-viz-state-mark" aria-hidden="true"></span><span class="pm-data-viz-state-message">${help.repeat(4)}</span></div>`,
          (q) => {
            const state = q(".pm-data-viz-state"),
              mark = q(".pm-data-viz-state-mark");
            near(
              rect(mark).width,
              rect(mark).height,
              "state marker retains square shape",
            );
            assert(
              rect(mark).top >= rect(state).top - tolerance,
              "safe alignment keeps initial content reachable",
            );
            assert(
              state.scrollHeight > state.clientHeight &&
                getComputedStyle(state).overflowY === "auto",
              "long state message is scrollable",
            );
            state.scrollTop = state.scrollHeight;
            assert(state.scrollTop > 0, "end of message is reachable");
            noOverflow(state, "state horizontal containment");
          },
        );
        // Batch 13: the shared footer, compact values, row actions and agenda surfaces.
        for (const variant of ["numbered", "compact"]) {
          const navItem = (kind, label) =>
            `<li class="pm-pagination-item"><button type="button" class="pm-pagination-link pm-pagination-${kind}">${svg(16)}${label ? `<span>${label}</span>` : ""}</button></li>`;
          const numbers =
            variant === "numbered"
              ? [1, 2, 3, 8]
                  .map(
                    (number, index) =>
                      `<li class="pm-pagination-item" data-page-distance="${index}" ${number === 1 || number === 8 ? 'data-page-edge="true"' : ""}><button class="pm-pagination-link">${number}</button></li>`,
                  )
                  .join("")
              : "";
          run(
            `${key}/pagination/${variant}/shared-controls`,
            `<nav class="pm-pagination" data-variant="${variant}"><div class="pm-pagination-layout"><div class="pm-pagination-page-size"><span class="pm-pagination-page-size-label">Rows per page</span><button class="pm-select-trigger pm-pagination-page-size-trigger" data-size="sm" role="combobox"><span>10</span>${svg(16)}</button></div><span class="pm-pagination-status">Page 1 of 8</span><ul class="pm-pagination-content">${navItem("first", "")}${navItem("prev", "Previous")}${numbers}${navItem("next", "Next")}${navItem("last", "")}</ul></div></nav>`,
            (q) => {
              const nav = q(".pm-pagination"),
                layout = q(".pm-pagination-layout"),
                list = q(".pm-pagination-content");
              near(rect(nav).width, width, "pagination fills its host");
              inside(list, nav, "navigation list");
              inside(q(".pm-pagination-page-size"), nav, "page size controls");
              inside(q(".pm-pagination-status"), nav, "page status");
              noOverflow(nav, "outer pagination");
              noOverflow(layout, "control layout");
              assert(
                getComputedStyle(layout).flexWrap === "wrap",
                "controls wrap independently of navigation",
              );
              if (variant === "compact") {
                noOverflow(list, "compact four arrows remain reachable");
                assert(
                  getComputedStyle(q(".pm-pagination-prev > span")).display ===
                    "none",
                  "compact arrow labels hidden visually",
                );
              } else if (list.scrollWidth > list.clientWidth + tolerance)
                assert(
                  getComputedStyle(list).overflowX === "auto",
                  "numbered range scrolls within its own list",
                );
              for (const name of ["first", "last"])
                assert(
                  (getComputedStyle(q(`.pm-pagination-${name} svg`))
                    .transform ===
                    "matrix(-1, 0, 0, 1, 0, 0)") ===
                    (dir === "rtl"),
                  "boundary arrows mirror with writing direction",
                );
            },
          );
        }
        for (const label of [false, true]) {
          run(
            `${key}/progress/end-value/${label}`,
            `<div class="pm-progress pm-progress-linear" data-color="primary" data-state="determinate">${label ? '<div class="pm-progress-header"><div class="pm-progress-label">Import contacts</div></div>' : ""}<div class="pm-progress-value-row"><div class="pm-progress-track"><div class="pm-progress-indicator" style="width:85%"></div></div><div class="pm-progress-value-text">85%</div></div></div>`,
            (q) => {
              const track = q(".pm-progress-track"),
                value = q(".pm-progress-value-text"),
                row = q(".pm-progress-value-row");
              near(
                center(track),
                center(value),
                "track and percentage share vertical center",
              );
              assert(
                dir === "ltr"
                  ? rect(value).left >= rect(track).right - tolerance
                  : rect(value).right <= rect(track).left + tolerance,
                "value follows track in logical inline direction",
              );
              inside(track, row, "track");
              inside(value, row, "percentage");
              noOverflow(row, "compact progress");
              assert(rect(track).width > 0, "nonzero track width");
            },
          );
        }
        const actionButton = (label, menu = false, justify = "center") =>
          `<button type="button" class="pm-btn ${menu ? "pm-dropdown-menu-item" : ""}" data-size="sm" data-variant="text" data-color="default" data-justify="${justify}"><span class="pm-btn-content" data-justify="${justify}"><span class="pm-btn-icon pm-btn-icon-start">${svg(14)}</span><span class="pm-btn-label">${label}</span></span></button>`;
        run(
          `${key}/datatable/menu/start-alignment`,
          `<div class="pm-datatable-row-actions-menu" style="max-width:100%"><div class="pm-datatable-row-actions-menu-items">${actionButton("View Northstar Retail", true)}${actionButton("Edit", true, "start")}${actionButton("Archive", true, "end")}</div></div>`,
          (q) => {
            const root = q(".pm-datatable-row-actions-menu"),
              icons = [...root.querySelectorAll(".pm-btn-icon")];
            for (const icon of icons)
              near(
                dir === "ltr" ? rect(icon).left : rect(icon).right,
                dir === "ltr" ? rect(icons[0]).left : rect(icons[0]).right,
                "menu icons share a logical start edge",
              );
            for (const button of root.querySelectorAll("button")) {
              inside(button, root, "menu action");
              noOverflow(button, "menu action text");
              const content = button.querySelector(".pm-btn-content"),
                icon = content.querySelector(".pm-btn-icon");
              const alignment = getComputedStyle(content).justifyContent;
              // Chrome 158 serializes flex-start as its equivalent flow-start.
              assert(
                ["flex-start", "flow-start", "start"].includes(alignment),
                `menu content (data-justify=${content.dataset.justify}) is aligned at start, got ${alignment}`,
              );
              // Button deliberately applies a negative optical start margin.
              const offset =
                dir === "ltr"
                  ? rect(icon).left - rect(content).left
                  : rect(content).right - rect(icon).right;
              near(
                offset,
                parseFloat(getComputedStyle(icon).marginInlineStart),
                "menu icon reaches logical content start with optical offset",
              );
            }
          },
        );
        run(
          `${key}/datatable/inline/wrapped-actions`,
          `<div class="pm-datatable-row-actions" style="width:${Math.min(width, 112)}px">${actionButton("View")}${actionButton("Edit")}${actionButton("Archive long translated action")}</div>`,
          (q) => {
            const root = q(".pm-datatable-row-actions"),
              buttons = [...root.querySelectorAll("button")];
            assert(
              getComputedStyle(root).flexWrap === "wrap",
              "inline actions wrap when resized",
            );
            assert(
              rect(buttons.at(-1)).top > rect(buttons[0]).top,
              "extra actions flow to another line",
            );
            buttons.forEach((button) => {
              inside(button, root, "action within its column");
              noOverflow(button, "action text");
              inside(
                button.querySelector(".pm-btn-label"),
                button,
                "action label",
              );
            });
            noOverflow(root, "inline action group");
          },
        );
        const agendaWidth = width === 640 ? 900 : width;
        run(
          `${key}/calendar/agenda/full-width`,
          `<div class="pm-calendar" style="width:${agendaWidth}px;height:240px"><div class="pm-calendar-agenda-view"><div class="pm-calendar-agenda-day"><div class="pm-calendar-agenda-day-header">Tuesday 1 September</div><div class="pm-calendar-agenda-events">${["Plugin release review", long].map((title, index) => `<div class="pm-calendar-draggable-event"><button type="button" class="pm-calendar-agenda-event"><div class="pm-calendar-agenda-time">${index === 0 ? "10:00 - 11:00" : "10:00 AM - 12:00 PM"}</div><div class="pm-calendar-agenda-title">${title}</div></button></div>`).join("")}</div></div></div></div>`,
          (q) => {
            const root = q(".pm-calendar"),
              events = [...root.querySelectorAll(".pm-calendar-agenda-event")];
            for (const event of events) {
              near(
                rect(event).width,
                rect(event.parentElement).width,
                "entire agenda row is clickable",
              );
              inside(
                event.querySelector(".pm-calendar-agenda-title"),
                event,
                "wrapped event title",
              );
              noOverflow(event, "agenda event");
            }
            if (agendaWidth === 900) {
              const titles = events.map((event) =>
                event.querySelector(".pm-calendar-agenda-title"),
              );
              near(
                dir === "ltr" ? rect(titles[0]).left : rect(titles[0]).right,
                dir === "ltr" ? rect(titles[1]).left : rect(titles[1]).right,
                "time columns align",
              );
            }
          },
        );
        for (const surface of ["--pm-background", "--pm-card", "--pm-muted"]) {
          run(
            `${key}/description-list/zebra/${surface}`,
            `<div style="background:hsl(var(${surface}))"><dl class="pm-description-list" data-zebra="true" data-orientation="horizontal"><div class="pm-description-list-item"><dt>Plan</dt><dd>Premium</dd></div><div class="pm-description-list-item"><dt>Status</dt><dd>Active</dd></div></dl></div>`,
            (q) => {
              const list = q(".pm-description-list"),
                rows = [...list.children];
              const ctx = document
                .createElement("canvas")
                .getContext("2d", { willReadFrequently: true });
              const base = getComputedStyle(list.parentElement).backgroundColor;
              const luminance = (overlay) => {
                ctx.clearRect(0, 0, 1, 1);
                ctx.fillStyle = base;
                ctx.fillRect(0, 0, 1, 1);
                ctx.fillStyle = overlay;
                ctx.fillRect(0, 0, 1, 1);
                const rgb = [...ctx.getImageData(0, 0, 1, 1).data]
                  .slice(0, 3)
                  .map((n) => n / 255)
                  .map((v) =>
                    v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4,
                  );
                return rgb[0] * 0.2126 + rgb[1] * 0.7152 + rgb[2] * 0.0722;
              };
              const a = luminance(getComputedStyle(rows[0]).backgroundColor),
                b = luminance(getComputedStyle(rows[1]).backgroundColor);
              assert(
                (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05) > 1.035,
                "zebra is distinguishable from its surrounding surface",
              );
            },
          );
        }
        run(
          `${key}/graph/bounded-canvas-empty-overlay`,
          `<div class="pm-stack" data-direction="column" data-align="stretch" data-gap="md"><p ${textAttrs}>Graph controls</p><div class="pm-stack" data-direction="column" data-align="stretch" data-shrink style="height:360px"><div class="pm-graph" role="application"><div style="height:100%"></div><div class="pm-graph__empty"><div class="pm-empty-state" data-size="sm"><div class="pm-empty-state-body">No nodes. Use Show nodes to restore the graph.</div></div></div></div></div></div>`,
          (q) => {
            const graph = q(".pm-graph"),
              empty = q(".pm-graph__empty");
            near(
              rect(graph).height,
              360,
              "bounded Stack establishes canvas height",
            );
            near(rect(graph).width, width, "canvas fills the bounded layout");
            assert(
              empty.offsetParent === graph,
              "empty state belongs to the canvas containing block",
            );
            near(
              center(empty),
              center(graph),
              "empty state centered vertically within graph",
            );
            near(
              rect(empty).left + rect(empty).width / 2,
              rect(graph).left + rect(graph).width / 2,
              "empty state centered horizontally within graph",
            );
            inside(empty, graph, "empty state overlay");
          },
        );
        run(
          `${key}/graph/compact-toolbar`,
          `<div class="pm-graph-workspace pm-graph-workspace--compact"><div class="pm-graph-workspace__compact-toolbar"><div class="pm-stack" data-direction="row" data-align="center" data-justify="between" data-gap="sm" data-wrap="wrap">${button("Tool palette")}${button("Node inspector")}</div></div></div>`,
          (q) => {
            const toolbar = q(".pm-graph-workspace__compact-toolbar");
            for (const btn of toolbar.querySelectorAll("button"))
              inside(btn, toolbar, "compact toolbar action");
            noOverflow(toolbar, "compact toolbar");
          },
        );
        for (const placement of ["header", "content"]) {
          const actions = `<div class="pm-extension-${placement === "header" ? "slot-actions" : "action-strip"}">${button("Preview locally")}${button(long)}</div>`;
          run(
            `${key}/extension-host/${placement}/wrapped-actions`,
            `<div data-geometry-reference>${button("Reference action")}</div><div class="pm-extension-panel-host"><section class="pm-extension-slot"><header class="pm-extension-slot-header"><div><h3 class="pm-extension-slot-title">Contribution settings</h3><p class="pm-extension-slot-description">${long}</p></div>${placement === "header" ? actions : ""}</header><div class="pm-extension-slot-content"><div class="pm-extension-field-host"><label class="pm-extension-field-label" for="example-extension-ref">${long}</label><div class="pm-extension-field-body"><input class="pm-input" id="example-extension-ref" data-size="md"></div></div>${placement === "content" ? actions : ""}</div></section></div>`,
            (q) => {
              const slot = q(".pm-extension-slot"),
                header = q(".pm-extension-slot-header"),
                body = q(".pm-extension-slot-content"),
                label = q(".pm-extension-field-label");
              const strip = q(
                `.pm-extension-${placement === "header" ? "slot-actions" : "action-strip"}`,
              );
              assert(
                rect(body).top > rect(header).bottom,
                "header and content have their own spacing",
              );
              inside(label, body, "long field label");
              noOverflow(label, "field label");
              for (const btn of strip.querySelectorAll("button")) {
                inside(btn, strip, "host action");
                noOverflow(btn, "host action text");
                inside(
                  btn.querySelector(".pm-btn-label"),
                  btn,
                  "host action label",
                );
                assert(
                  rect(btn).height >=
                    rect(q("[data-geometry-reference] button")).height -
                      tolerance,
                  "minimum button preset height",
                );
              }
              noOverflow(slot, "extension slot");
            },
          );
        }
        // Batch 14.1: trailing gutter, Stat hierarchy, readable semantic chips,
        // bottom-aligned footers, and embedded history/action sizing.
        for (const virtualized of [false, true]) {
          run(
            `${key}/datatable/${virtualized ? "virtual" : "ordinary"}/trailing-gutter`,
            `<div class="pm-datatable-container" data-virtualized="${virtualized}"><div class="pm-datatable-viewport"><table class="pm-datatable"><thead class="pm-datatable-header"><tr class="pm-datatable-row"><th class="pm-datatable-header-cell">Customer</th><th class="pm-datatable-header-cell">Actions</th></tr></thead><tbody class="pm-datatable-body"><tr class="pm-datatable-row"><td class="pm-datatable-cell">Atlas</td><td class="pm-datatable-cell">View</td></tr></tbody></table></div></div>`,
            (q) => {
              const viewport = q(".pm-datatable-viewport"),
                table = q("table");
              const style = getComputedStyle(viewport);
              const border =
                parseFloat(style.borderLeftWidth) +
                parseFloat(style.borderRightWidth);
              assert(
                style.scrollbarGutter === (virtualized ? "stable" : "auto"),
                "reserve a vertical gutter only for virtualization",
              );
              if (!virtualized)
                near(
                  viewport.offsetWidth - viewport.clientWidth - border,
                  0,
                  "no trailing scrollbar strip",
                );
              table.style.width = `${viewport.clientWidth}px`;
              table.style.setProperty(
                "--pm-datatable-columns",
                `${viewport.clientWidth / 2}px ${viewport.clientWidth / 2}px`,
              );
              const header = q("thead tr"),
                row = q("tbody tr");
              near(
                rect(header).width,
                viewport.clientWidth,
                "header fills available content",
              );
              near(
                rect(row).width,
                rect(header).width,
                "body and header track alignment",
              );
            },
          );
        }
        const statValue = (size, leading = false, loading = false) =>
          `<div class="pm-data-viz-stat" data-size="${size}" data-variant="panel" data-icon-layout="${leading ? "leading" : "inline"}"><div class="pm-data-viz-stat-content"><div class="pm-data-viz-stat-main"><div class="pm-data-viz-stat-header"><div class="pm-data-viz-stat-heading"><span class="pm-data-viz-stat-label">Orders</span></div></div><div class="pm-data-viz-stat-value-row">${loading ? '<span class="pm-data-viz-stat-skeleton pm-data-viz-stat-skeleton-value"></span>' : '<div class="pm-data-viz-stat-value">12,486</div>'}</div></div></div></div>`;
        run(
          `${key}/stat/value-scale`,
          ["sm", "md", "lg"].map((size) => statValue(size)).join(""),
          (q) => {
            const values = [
              ...fixture.querySelectorAll(".pm-data-viz-stat-value"),
            ];
            const sizes = values.map((el) =>
              parseFloat(getComputedStyle(el).fontSize),
            );
            assert(
              sizes[0] < sizes[1] && sizes[1] < sizes[2],
              "size presets retain a distinct hierarchy even in narrow cards",
            );
            near(sizes[0], 20, "compact KPI scale");
            near(sizes[1], width === 180 ? 22 : 24, "normal KPI scale");
            near(sizes[2], width === 180 ? 24 : 28, "hero KPI scale");
            for (const value of values) {
              assert(
                Number(getComputedStyle(value).fontWeight) === 600,
                "semibold value",
              );
              near(
                parseFloat(getComputedStyle(value).lineHeight),
                parseFloat(getComputedStyle(value).fontSize) * 1.2,
                "consistent number line height",
              );
            }
          },
        );
        for (const size of ["sm", "md", "lg"]) {
          run(
            `${key}/stat/${size}/skeleton-and-leading`,
            statValue(size) +
              statValue(size, true) +
              statValue(size, false, true),
            (q) => {
              const values = [
                ...fixture.querySelectorAll(".pm-data-viz-stat-value"),
              ];
              near(
                parseFloat(getComputedStyle(values[0]).fontSize),
                parseFloat(getComputedStyle(values[1]).fontSize),
                "leading and inline values share a scale",
              );
              near(
                rect(values[0]).height,
                rect(q(".pm-data-viz-stat-skeleton-value")).height,
                "loading value reserves the final line height",
              );
            },
          );
        }
        for (const tone of [
          "neutral",
          "primary",
          "success",
          "info",
          "warning",
          "danger",
        ]) {
          for (const variant of ["panel", "soft", "plain"]) {
            run(
              `${key}/stat/${tone}/${variant}/text-contrast`,
              `<div style="background:hsl(var(--pm-muted))"><div class="pm-data-viz-stat" data-tone="${tone}" data-variant="${variant}" data-size="md"><div class="pm-data-viz-stat-content"><div class="pm-data-viz-stat-main"><div class="pm-data-viz-stat-header"><div class="pm-data-viz-stat-heading"><span class="pm-data-viz-stat-label">Metric</span></div><span class="pm-data-viz-stat-status" data-tone="${tone}"><span class="pm-data-viz-stat-status-dot"></span><span class="pm-data-viz-stat-status-label">On plan</span></span></div><div class="pm-data-viz-stat-value-row"><div class="pm-data-viz-stat-value">42</div><div class="pm-data-viz-stat-trend" data-tone="${tone}"><span class="pm-data-viz-stat-trend-value">+7%</span><span class="pm-data-viz-stat-trend-label">vs yesterday</span></div></div></div></div></div></div>`,
              (q) => {
                const stat = q(".pm-data-viz-stat"),
                  status = q(".pm-data-viz-stat-status"),
                  trend = q(".pm-data-viz-stat-trend");
                const ctx = document
                  .createElement("canvas")
                  .getContext("2d", { willReadFrequently: true });
                const lum = () => {
                  const c = [...ctx.getImageData(0, 0, 1, 1).data]
                    .slice(0, 3)
                    .map((n) => n / 255)
                    .map((v) =>
                      v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4,
                    );
                  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
                };
                const paint = (color) => {
                  ctx.fillStyle = color;
                  ctx.fillRect(0, 0, 1, 1);
                };
                for (const el of [
                  status.querySelector(".pm-data-viz-stat-status-label"),
                  trend.querySelector(".pm-data-viz-stat-trend-value"),
                  trend.querySelector(".pm-data-viz-stat-trend-label"),
                ]) {
                  ctx.clearRect(0, 0, 1, 1);
                  paint(getComputedStyle(stat.parentElement).backgroundColor);
                  paint(getComputedStyle(stat).backgroundColor);
                  // The strongest existing soft-surface tint bounds the gradient's background blend.
                  if (variant === "soft")
                    paint(
                      `hsl(${getComputedStyle(stat).getPropertyValue("--pm-stat-accent").trim()} / .085)`,
                    );
                  paint(
                    getComputedStyle(
                      el.closest(
                        ".pm-data-viz-stat-status, .pm-data-viz-stat-trend",
                      ),
                    ).backgroundColor,
                  );
                  const bg = lum();
                  paint(getComputedStyle(el).color);
                  const fg = lum();
                  const ratio =
                    (Math.max(bg, fg) + 0.05) / (Math.min(bg, fg) + 0.05);
                  assert(
                    ratio >= 4.5,
                    `normal-sized ${el.className} contrast ${ratio.toFixed(2)}:1`,
                  );
                }
                if (width >= 320) {
                  near(
                    dir === "ltr" ? rect(status).right : rect(status).left,
                    dir === "ltr"
                      ? rect(q(".pm-data-viz-stat-header")).right
                      : rect(q(".pm-data-viz-stat-header")).left,
                    "status stays at logical end",
                  );
                }
              },
            );
          }
        }
        for (const leading of [false, true])
          run(
            `${key}/stat/footer-history-action/${leading}`,
            `<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;${width === 180 ? "grid-template-columns:1fr" : ""}">${[false, true].map((extra) => `<div class="pm-data-viz-stat" data-variant="panel" data-size="md" data-actionable="true" data-has-icon="${leading}" data-icon-layout="${leading ? "leading" : "inline"}" data-icon-align="${leading ? "center" : "top"}"><div class="pm-data-viz-stat-content">${leading ? `<span class="pm-data-viz-stat-icon pm-data-viz-stat-icon-leading">${svg(16)}</span>` : ""}<div class="pm-data-viz-stat-main"><div class="pm-data-viz-stat-header"><div class="pm-data-viz-stat-heading"><span class="pm-data-viz-stat-label">Orders</span></div></div><div class="pm-data-viz-stat-value-row"><div class="pm-data-viz-stat-value">42</div></div>${extra ? `<div class="pm-data-viz-stat-details"><span>${help}</span></div>` : ""}<div class="pm-data-viz-stat-sparkline" data-placement="below"><div class="pm-data-viz-sparkline" style="height:48px">${svg(16)}</div></div></div></div><div class="pm-data-viz-stat-footer"><div class="pm-data-viz-stat-footer-content">Updated today</div><button type="button" class="pm-data-viz-stat-action">View details</button></div></div>`).join("")}</div>`,
            (q) => {
              const cards = [...fixture.querySelectorAll(".pm-data-viz-stat")];
              for (const stat of cards) {
                const footer = stat.querySelector(".pm-data-viz-stat-footer"),
                  action = stat.querySelector(".pm-data-viz-stat-action"),
                  spark = stat.querySelector(".pm-data-viz-sparkline");
                const style = getComputedStyle(stat);
                near(
                  rect(stat).bottom - rect(footer).bottom,
                  parseFloat(style.paddingBottom) +
                    parseFloat(style.borderBottomWidth),
                  "footer is bottom-aligned",
                );
                near(
                  rect(spark).height,
                  48,
                  "embedded history preserves normalized height",
                );
                near(
                  rect(spark).bottom,
                  rect(stat.querySelector(".pm-data-viz-stat-content")).bottom,
                  "history anchors to the bottom of the body",
                );
                assert(
                  rect(action).height >= 24 - tolerance,
                  "native action has a usable minimum target",
                );
                inside(action, stat, "action is contained");
                assert(
                  getComputedStyle(stat).cursor === "pointer",
                  "clickable card affordance",
                );
                action.focus();
                assert(
                  document.activeElement === action,
                  "native action is keyboard focusable",
                );
                action.blur();
              }
              if (width >= 320) {
                near(
                  rect(cards[0].querySelector(".pm-data-viz-stat-footer"))
                    .bottom,
                  rect(cards[1].querySelector(".pm-data-viz-stat-footer"))
                    .bottom,
                  "equal-height peer footers share their bottom edge",
                );
                near(
                  rect(cards[0].querySelector(".pm-data-viz-sparkline")).top,
                  rect(cards[1].querySelector(".pm-data-viz-sparkline")).top,
                  "peer histories align despite different detail heights",
                );
              }
            },
          );
        // Compact Stat markup: the value/trend cluster stays at logical start
        // and the bounded chart at logical end, even on a wrapped line.
        for (const leading of [false, true]) {
          for (const loading of [false, true]) {
            for (const value of ["18k", "£124,500.00"])
              for (const hasTrend of [false, true]) {
                const spark = loading
                  ? '<div style="height:28px" aria-hidden="true"><span class="pm-data-viz-stat-skeleton pm-data-viz-stat-skeleton-sparkline"></span></div>'
                  : '<div class="pm-data-viz-sparkline" data-size="sm" data-tone="success" style="height:28px"><svg viewBox="0 0 120 40" preserveAspectRatio="none" width="100%" height="100%"><path class="pm-data-viz-sparkline-line" d="M 3 36 L 30 20 L 117 4" vector-effect="non-scaling-stroke"/></svg></div>';
                run(
                  `${key}/stat/inline-sparkline/${leading}/${loading}/${value}/${hasTrend}`,
                  `<div class="pm-data-viz-stat" data-variant="panel" data-size="md" data-icon-layout="${leading ? "leading" : "inline"}" data-has-icon="${leading ? "true" : "false"}" data-loading="${loading ? "true" : "false"}"><div class="pm-data-viz-stat-content">${leading ? `<span class="pm-data-viz-stat-icon pm-data-viz-stat-icon-leading">${svg(16)}</span>` : ""}<div class="pm-data-viz-stat-main"><div class="pm-data-viz-stat-header"><div class="pm-data-viz-stat-heading"><span class="pm-data-viz-stat-label">Orders</span></div><span class="pm-data-viz-stat-status" data-tone="success"><span class="pm-data-viz-stat-status-label">Healthy</span></span></div><div class="pm-data-viz-stat-value-row"><div class="pm-data-viz-stat-value-with-sparkline"><div class="pm-data-viz-stat-inline-metric">${loading ? '<span class="pm-data-viz-stat-skeleton pm-data-viz-stat-skeleton-value"></span>' : `<div class="pm-data-viz-stat-value">${value}</div>`}${hasTrend ? (loading ? '<span class="pm-data-viz-stat-skeleton pm-data-viz-stat-skeleton-trend"></span>' : '<div class="pm-data-viz-stat-trend" data-tone="success"><span class="pm-data-viz-stat-trend-value">+7%</span></div>') : ""}</div><div class="pm-data-viz-stat-sparkline" data-placement="inline">${spark}</div></div></div></div></div></div>`,
                  (q) => {
                    const stat = q(".pm-data-viz-stat"),
                      main = q(".pm-data-viz-stat-main"),
                      group = q(".pm-data-viz-stat-value-with-sparkline"),
                      metric = q(".pm-data-viz-stat-inline-metric"),
                      valueEl = metric.firstElementChild,
                      indicator = q('[data-placement="inline"]'),
                      chart = indicator.firstElementChild,
                      status = q(".pm-data-viz-stat-status");
                    inside(group, main, "inline value group");
                    inside(metric, group, "metric cluster");
                    inside(valueEl, metric, "metric value");
                    inside(indicator, group, "inline sparkline");
                    if (hasTrend)
                      inside(
                        metric.lastElementChild,
                        metric,
                        "trend remains in metric cluster",
                      );
                    near(
                      rect(group).width,
                      rect(main).width,
                      "inline row spans the metric body",
                    );
                    near(
                      dir === "ltr"
                        ? rect(indicator).right
                        : rect(indicator).left,
                      dir === "ltr" ? rect(group).right : rect(group).left,
                      "chart aligns to logical end",
                    );
                    near(
                      rect(chart).height,
                      28,
                      "compact chart or loading placeholder height",
                    );
                    near(
                      rect(indicator).width,
                      Math.min(96, rect(group).width),
                      "bounded indicator width",
                    );
                    const v = rect(metric),
                      c = rect(indicator);
                    assert(
                      c.top >= v.bottom - tolerance ||
                        (dir === "ltr"
                          ? c.left >= v.right - tolerance
                          : c.right <= v.left + tolerance),
                      "value and chart must not overlap",
                    );
                    if (c.top < v.bottom - tolerance)
                      near(
                        center(metric),
                        center(indicator),
                        "inline indicator vertically centered against metric cluster",
                      );
                    if (width >= 320) noOverflow(valueEl, "readable KPI value");
                    if (
                      width === 640 ||
                      (width >= 320 && !hasTrend && value === "18k")
                    )
                      assert(
                        c.top < v.bottom - tolerance,
                        "chart remains on value line when space permits",
                      );
                    if (!loading) {
                      near(
                        parseFloat(
                          getComputedStyle(q(".pm-data-viz-sparkline-line"))
                            .strokeWidth,
                        ),
                        1.5,
                        "compact stroke width",
                      );
                      assert(
                        !fixture.querySelector(".pm-data-viz-sparkline-end"),
                        "inline default has no endpoint",
                      );
                    }
                    // Preserve the existing header's narrow-column fallback; in
                    // ordinary cards the status must remain at logical end.
                    const header = q(".pm-data-viz-stat-header");
                    if (getComputedStyle(header).flexDirection === "column") {
                      inside(status, header, "narrow stacked status");
                      assert(
                        rect(status).top >=
                          rect(q(".pm-data-viz-stat-heading")).bottom -
                            tolerance,
                        "narrow header status follows label",
                      );
                    } else
                      near(
                        dir === "ltr" ? rect(status).right : rect(status).left,
                        dir === "ltr" ? rect(header).right : rect(header).left,
                        "status remains at logical end",
                      );
                  },
                );
              }
          }
        }
        fixture.remove();
      }
    }
  }
  return { cases, failures };
}
