// A browser-side CSS geometry contract. These fixtures mirror the shipping
// component classes/slots; mounted React interaction tests live in Vitest.
export function runGeometryFixtures() {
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
        fixture.remove();
      }
    }
  }
  return { cases, failures };
}
