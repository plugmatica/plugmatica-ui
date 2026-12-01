// A browser-side CSS geometry contract. These fixtures mirror the shipping
// component classes/slots; mounted React interaction tests live in Vitest.
export function runGeometryFixtures({ resizeTextarea, resetTextareaResize }) {
  const failures = [];
  let cases = 0;
  const tolerance = 1;
  const rect = (node) => node.getBoundingClientRect();
  const center = (node) => { const r = rect(node); return r.top + r.height / 2; };
  const assert = (condition, message) => { if (!condition) throw new Error(message); };
  const near = (actual, expected, message) => assert(Math.abs(actual - expected) <= tolerance,
    `${message}: ${actual.toFixed(2)} != ${expected.toFixed(2)}`);
  const inside = (node, parent, message) => {
    const a = rect(node), b = rect(parent);
    assert(a.left >= b.left - tolerance && a.right <= b.right + tolerance, `${message}: inline overflow`);
    assert(a.top >= b.top - tolerance && a.bottom <= b.bottom + tolerance, `${message}: block overflow`);
  };
  const noOverflow = (node, message) => assert(node.scrollWidth <= node.clientWidth + tolerance, `${message}: scroll overflow`);
  const svg = (size) => `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 16 16"><path d="M2 8l4 4 8-8" fill="none" stroke="currentColor"/></svg>`;
  const button = (label, { classes = '', icon = false, full = false, link = false } = {}) => {
    const tag = link ? 'a' : 'button';
    return `<${tag} ${link ? 'href="#"' : 'type="button"'} class="pm-btn ${classes}" data-variant="${link ? 'link' : 'text'}" data-size="sm" data-color="default" data-justify="center" ${icon ? 'data-icon-only aria-label="Close"' : ''} ${full ? 'data-full-width' : ''}><span class="pm-btn-content" data-justify="center">${icon ? `<span class="pm-btn-icon pm-btn-icon-only">${svg(14)}</span>` : `<span class="pm-btn-label">${label}</span>`}</span></${tag}>`;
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
    try { check(q); } catch (error) { failures.push(`${name}: ${error.message}`); }
    fixture.replaceChildren();
  }
  for (const theme of ['light', 'dark']) {
    document.documentElement.dataset.theme = theme;
    for (const dir of ['ltr', 'rtl']) {
      // Exercise nested direction rather than relying on document direction.
      document.documentElement.dir = dir === 'ltr' ? 'rtl' : 'ltr';
      for (const width of [180, 320, 640]) {
        fixture = document.createElement('div');
        fixture.dir = dir;
        fixture.style.cssText = `width:${width}px;margin:0;position:relative;font-family:var(--pm-font-sans);font-size:var(--pm-text-md);line-height:var(--pm-leading-base);`;
        document.body.append(fixture);
        const key = `${theme}/${dir}/${width}`;
        const long = 'Benachrichtigungseinstellungen ' + 'Verbindungswiederherstellung'.repeat(3);
        const help = 'Additional information for the selected setting. ' + long;
        for (const component of ['checkbox', 'radio', 'switch']) {
          for (const mode of ['label', 'described', 'description-only', 'long-label']) {
            const control = component === 'checkbox' ? `<span class="pm-checkbox-indicator">${svg(14)}</span>` : component === 'radio' ? '<span class="pm-radio-indicator"><span class="pm-radio-dot"></span></span>' : '<span class="pm-switch-thumb"></span>';
            const label = mode === 'description-only' ? '' : `<span class="pm-${component}-label">${mode === 'long-label' ? long : 'Enabled'}</span>`;
            const description = mode === 'label' || mode === 'long-label' ? '' : `<span class="pm-${component}-description">${help}</span>`;
            run(`${key}/${component}/${mode}`, `<div class="pm-${component}-field"><button class="pm-${component}" data-state="checked">${control}</button><span class="pm-${component}-text">${label}${description}</span></div>`, q => {
              const c = q(`.pm-${component}`), text = q(`.pm-${component}-text`), first = text.firstElementChild;
              const lineHeight = parseFloat(getComputedStyle(first).lineHeight);
              near(center(c), rect(first).top + lineHeight / 2, 'control vs first text line');
              inside(text, fixture, 'field text'); noOverflow(text, 'field text');
              const indicator = c.firstElementChild;
              inside(indicator, c, 'indicator');
              if (component !== 'switch') near(center(indicator), center(c), 'indicator center');
            });
          }
        }
        for (const state of ['unchecked', 'checked']) {
          run(`${key}/switch/${state}`, `<button class="pm-switch" data-state="${state}"><span class="pm-switch-thumb"></span></button>`, q => {
            const track = q('.pm-switch'), thumb = q('.pm-switch-thumb');
            const a = rect(track), b = rect(thumb), style = getComputedStyle(track);
            const left = (dir === 'ltr') === (state === 'unchecked');
            const inset = left ? b.left - a.left : a.right - b.right;
            near(inset, parseFloat(style.paddingInlineStart) + parseFloat(style.borderInlineStartWidth), 'thumb endpoint');
            near(center(thumb), center(track), 'thumb center'); inside(thumb, track, 'thumb');
          });
        }
        for (const size of ['sm', 'md', 'lg']) {
          run(`${key}/select/${size}`, `<button class="pm-select-trigger" data-slot="select-trigger" data-size="${size}"><span class="pm-select-value" data-slot="select-value">${long}</span><span class="pm-select-icon">${svg(14)}</span></button><div class="pm-select-content" style="--radix-select-trigger-width:${width}px;--radix-select-content-available-width:${width}px"><div class="pm-select-viewport"><div class="pm-select-item" data-slot="select-item"><span class="pm-select-item-indicator">${svg(14)}</span><span class="option-text">${long}</span></div></div></div>`, q => {
            const trigger = q('.pm-select-trigger'), popup = q('.pm-select-content'), viewport = q('.pm-select-viewport'), item = q('.pm-select-item'), indicator = q('.pm-select-item-indicator'), text = q('.option-text');
            near(rect(trigger).width, width, 'trigger width');
            inside(popup, fixture, 'popup'); inside(item, viewport, 'item'); inside(text, item, 'option label'); inside(indicator, item, 'indicator');
            noOverflow(viewport, 'viewport'); noOverflow(item, 'item');
            assert(dir === 'ltr' ? rect(indicator).right <= rect(text).left + tolerance : rect(indicator).left >= rect(text).right - tolerance, 'indicator must precede label at inline-start');
            assert(getComputedStyle(q('.pm-select-value')).textAlign === 'start', 'value alignment');
          });
        }
        for (const size of ['sm', 'md', 'lg']) {
          for (const iconSize of [0, 16, 24]) {
            for (const close of [false, true]) {
              for (const mode of ['title', 'description', 'details', 'long']) {
                const primary = `<div class="pm-toast-${mode === 'description' || mode === 'long' ? 'description' : 'title'}">${mode === 'long' ? help : 'Saved'}</div>`;
                const details = mode === 'details' ? `<div class="pm-toast-details"><div class="pm-toast-description">${help}</div><div class="pm-toast-actions">${button('Review translated notification')}</div></div>` : '';
                run(`${key}/toast/${size}/${iconSize}/${close}/${mode}`, `<div class="pm-toast" data-size="${size}" data-variant="success" data-has-icon="${Boolean(iconSize)}" data-has-close="${close}" data-has-details="${Boolean(details)}">${iconSize ? `<div class="pm-toast-icon">${svg(iconSize)}</div>` : ''}<div class="pm-toast-content"><div class="pm-toast-primary">${primary}</div>${details}</div>${close ? button('', { icon: true, classes: 'pm-toast-close' }) : ''}</div>`, q => {
                  const root = q('.pm-toast'), content = q('.pm-toast-content'), header = q('.pm-toast-primary'), message = header.firstElementChild;
                  inside(root, fixture, 'toast'); inside(content, root, 'content'); noOverflow(root, 'toast'); noOverflow(content, 'content');
                  if (mode !== 'long') {
                    if (iconSize) near(center(q('.pm-toast-icon svg')), center(message), 'icon vs primary text');
                    if (close) near(center(q('.pm-toast-close')), center(message), 'close vs primary text');
                    if (mode !== 'details') near(center(message), center(root), 'single message center');
                  }
                  if (close) {
                    const closeNode = q('.pm-toast-close'); inside(closeNode, root, 'close');
                    assert(dir === 'ltr' ? rect(closeNode).left >= rect(content).right - tolerance : rect(closeNode).right <= rect(content).left + tolerance, 'close overlaps message');
                    if (mode === 'long') near(rect(closeNode).top, rect(header).top, 'long message close anchored at top');
                  }
                  if (details) {
                    assert(rect(q('.pm-toast-details')).top >= rect(header).bottom - tolerance, 'details overlap title');
                    inside(q('.pm-toast-actions .pm-btn'), q('.pm-toast-details'), 'action');
                    noOverflow(q('.pm-toast-actions'), 'actions');
                  }
                });
              }
            }
          }
        }
        for (const align of ['start', 'stretch']) {
          run(`${key}/stack/${align}`, `<div class="pm-stack" data-direction="column" data-align="${align}">${button('Guide', {link: true})}</div>`, q => {
            const stack = q('.pm-stack'), action = q('.pm-btn');
            if (align === 'stretch') near(rect(action).width, rect(stack).width, 'stretched link');
            else assert(rect(action).width < rect(stack).width - tolerance, 'default link should be content-sized');
          });
        }
        run(`${key}/button/full-width`, button('Guide', {link: true, full: true}), q => near(rect(q('.pm-btn')).width, width, 'full width link'));
        for (const name of ['banner', 'callout']) {
          run(`${key}/${name}`, `<div class="pm-${name}" data-size="md" data-variant="info"><span class="pm-${name}-icon">${svg(16)}</span><div class="pm-${name}-body"><div class="pm-${name}-description">Message</div></div><div class="pm-${name}-actions">${button('Reconnect')}</div></div>`, q => {
            const root = q(`.pm-${name}`), icon = q(`.pm-${name}-icon svg`), body = q(`.pm-${name}-body`), action = q('.pm-btn');
            near(center(icon), center(body), 'message and icon'); inside(action, root, 'action'); noOverflow(root, 'feedback');
            if (rect(action).top < rect(body).bottom) near(center(action), center(body), 'same-row action');
            else assert(rect(action).top >= rect(body).bottom - tolerance, 'wrapped action overlaps message');
          });
        }
        for (const size of ['sm', 'md', 'lg']) {
          run(`${key}/textarea/${size}`, `<div class="pm-textarea-group" data-size="${size}"><div class="pm-textarea-wrapper"><textarea class="pm-textarea" data-size="${size}" rows="8" data-auto-resize></textarea><div class="pm-textarea-count">100 / 200</div></div></div>`, q => {
            const field = q('textarea'), count = q('.pm-textarea-count'), wrapper = q('.pm-textarea-wrapper');
            const style = getComputedStyle(field);
            const line = parseFloat(style.lineHeight);
            const chrome = ['paddingTop', 'paddingBottom', 'borderTopWidth', 'borderBottomWidth'].reduce((sum, k) => sum + parseFloat(style[k]), 0);
            const lines = n => Array.from({ length: n }, (_, i) => `Line ${i + 1}`).join('\n');
            field.value = lines(1); resizeTextarea(field, 2, 4);
            near(rect(field).height, line * 2 + chrome, 'minimum row height independent of native rows');
            field.value = lines(3); resizeTextarea(field, 2, 4);
            near(rect(field).height, line * 3 + chrome, 'content height including borders');
            assert(field.scrollHeight <= field.clientHeight + tolerance, 'three lines must not clip');
            field.value = lines(12); resizeTextarea(field, 2, 4);
            near(rect(field).height, line * 4 + chrome, 'maximum row height');
            assert(getComputedStyle(field).overflowY === 'auto', 'capped field must allow vertical scrolling');
            assert(field.scrollHeight > field.clientHeight, 'long content must scroll');
            field.scrollTop = field.scrollHeight;
            assert(field.scrollTop > 0, 'last lines must be reachable');
            const scrollTop = field.scrollTop;
            resizeTextarea(field, 2, 4);
            near(field.scrollTop, scrollTop, 'resize should preserve scroll position');
            assert(rect(count).top >= rect(field).bottom - tolerance, 'counter overlaps editing surface');
            near(dir === 'ltr' ? rect(count).right : rect(count).left, dir === 'ltr' ? rect(field).right : rect(field).left, 'logical counter alignment');
            inside(count, wrapper, 'counter');
            field.value = lines(1); resizeTextarea(field, 2, 4);
            near(rect(field).height, line * 2 + chrome, 'shrink on edit');
            field.value = lines(12); resizeTextarea(field, 2);
            assert(field.scrollHeight <= field.clientHeight + tolerance, 'uncapped field fits all content');
            field.value = 'Word '.repeat(60); resizeTextarea(field, 1);
            const wideHeight = rect(field).height;
            wrapper.style.width = '60%'; resizeTextarea(field, 1);
            assert(rect(field).height > wideHeight, 'narrower field should grow for wrapped lines');
            field.removeAttribute('data-auto-resize'); resetTextareaResize(field);
            assert(!field.style.getPropertyValue('--_pm-textarea-auto-height'), 'stale auto-resize height');
            assert(getComputedStyle(field).resize === 'vertical', 'native resize restored');
          });
        }
        for (const overlay of ['dialog', 'sheet']) {
          for (const mode of ['headerless', 'short-header', 'long-header', 'no-close', 'footer-only', ...(overlay === 'sheet' ? ['nested-header', 'direct-title'] : [])]) {
            const close = mode !== 'no-close';
            const header = mode === 'short-header' || mode === 'long-header' || mode === 'nested-header';
            const heading = `<div class="pm-${overlay}-header"><div class="pm-${overlay}-title">${mode === 'long-header' ? long : 'Review'}</div></div>`;
            const field = `<div class="pm-${overlay}-body"><input class="pm-input" aria-label="Search" /></div>`;
            const body = mode === 'footer-only' ? `<div class="pm-${overlay}-footer">${button('Done')}</div>` : mode === 'nested-header' ? `<form>${heading}${field}</form>` : `${mode === 'direct-title' ? '<div class="pm-sheet-title">Review</div>' : ''}${field}`;
            const content = `${mode === 'headerless' ? '<span class="sr-only">Accessible title</span>' : ''}${header && mode !== 'nested-header' ? heading : ''}${body}${close ? button('', {icon:true, classes:`pm-${overlay}-close`}) : ''}`;
            // Place the overlay surface in a bounded host to exercise its actual
            // interior CSS at all three widths, independent of viewport placement.
            run(`${key}/${overlay}/${mode}`, `<div class="pm-${overlay}-content" data-size="sm" data-side="right" ${close ? 'data-has-close' : ''} ${header && overlay === 'dialog' ? 'data-has-header' : ''} style="position:relative;inset:auto;transform:none;width:100%;max-width:none;max-height:none">${content}</div>`, q => {
              const surface = q(`.pm-${overlay}-content`);
              const target = q(mode === 'footer-only' ? `.pm-${overlay}-footer` : mode === 'direct-title' ? '.pm-sheet-title' : `.pm-${overlay}-body`);
              inside(surface, fixture, 'overlay surface'); noOverflow(surface, 'overlay surface'); inside(target, surface, 'first content');
              if (close) {
                const dismiss = q(`.pm-${overlay}-close`);
                inside(dismiss, surface, 'dismiss button');
                assert(rect(target).top >= rect(dismiss).bottom - tolerance, 'close overlaps content');
                if (header && mode !== 'nested-header') {
                  const title = q(`.pm-${overlay}-title`);
                  assert(dir === 'ltr' ? rect(title).right <= rect(dismiss).left + tolerance : rect(title).left >= rect(dismiss).right - tolerance, 'title overlaps close');
                }
                if (mode === 'nested-header') assert(rect(q('.pm-sheet-header')).top >= rect(dismiss).bottom - tolerance, 'nested header overlaps close');
              } else {
                const before = parseFloat(getComputedStyle(surface).paddingTop);
                surface.setAttribute('data-has-close', 'true');
                assert(parseFloat(getComputedStyle(surface).paddingTop) > before, 'only enabled close controls reserve a top row');
                surface.removeAttribute('data-has-close');
                near(parseFloat(getComputedStyle(surface).paddingTop), before, 'no stale close reservation');
              }
            });
          }
        }
        for (const layout of ['left', 'alternate']) {
          for (const label of ['December 2026', long]) {
            run(`${key}/timeline/${layout}/${label === long ? 'long' : 'short'}`, `<div class="pm-timeline" data-orientation="vertical" data-layout="${layout}"><div class="pm-timeline-group"><div class="pm-timeline-group-header"><div class="pm-timeline-group-title">${label}</div></div><div class="pm-timeline-item" data-orientation="vertical" data-layout="${layout}" data-marker-size="md"><div class="pm-timeline-left"></div><div class="pm-timeline-separator"><div class="pm-timeline-dot"><div class="pm-timeline-dot-inner"></div></div></div><div class="pm-timeline-right"><div class="pm-timeline-content"><div class="pm-timeline-header"><div class="pm-timeline-title">${long}</div><div class="pm-timeline-header-actions"></div></div></div></div></div></div></div>`, q => {
              const group = q('.pm-timeline-group'), title = q('.pm-timeline-group-title'), header = q('.pm-timeline-group-header'), marker = q('.pm-timeline-dot'), content = q('.pm-timeline-content'), eventTitle = q('.pm-timeline-title');
              inside(title, header, 'group heading'); inside(eventTitle, group, 'event title'); noOverflow(group, 'timeline group');
              const connector = getComputedStyle(header, '::after');
              const inset = parseFloat(connector.insetInlineStart), lineWidth = parseFloat(connector.inlineSize);
              const lineCenter = dir === 'ltr' ? rect(header).left + inset + lineWidth / 2 : rect(header).right - inset - lineWidth / 2;
              near(lineCenter, rect(marker).left + rect(marker).width / 2, 'group connector aligns to marker');
              near(rect(header).bottom - parseFloat(connector.insetBlockEnd), rect(marker).top, 'connector reaches next marker');
              if (layout === 'alternate') near(rect(title).left + rect(title).width / 2, rect(header).left + rect(header).width / 2, 'centered alternate group title');
              else near(dir === 'ltr' ? rect(title).left : rect(title).right, dir === 'ltr' ? rect(eventTitle).left : rect(eventTitle).right, 'heading aligns with event text');
            });
          }
        }
        fixture.remove();
      }
    }
  }
  return { cases, failures };
}
