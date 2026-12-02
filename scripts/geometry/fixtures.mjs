// A browser-side CSS geometry contract. These fixtures mirror the shipping
// component classes/slots; mounted React interaction tests live in Vitest.
export function runGeometryFixtures({ resizeTextarea, resetTextareaResize, readTabOverflow, scrollTabs, revealTab }) {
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
  const homeIcon = '<svg aria-hidden="true" class="pm-breadcrumb-home-icon" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m3 10 9-7 9 7v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 21v-6h6v6"/></svg>';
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
          for (const host of ['plain', 'prose']) {
            let labelOnlyOffset;
            for (const mode of ['label', 'described', 'description-only', 'long-label', 'long-described']) {
              const control = component === 'checkbox' ? `<span class="pm-checkbox-indicator">${svg(14)}</span>` : component === 'radio' ? '<span class="pm-radio-indicator"><span class="pm-radio-dot"></span></span>' : '<span class="pm-switch-thumb"></span>';
              const label = mode === 'description-only' ? '' : `<span class="pm-${component}-label">${mode.startsWith('long-') ? long : 'Enabled'}</span>`;
              const description = mode === 'label' || mode === 'long-label' ? '' : `<span class="pm-${component}-description">${help}</span>`;
              // Mirror the actual field wrappers, including the hidden native
              // form input Radix renders as an absolutely positioned sibling.
              const outer = component === 'radio' ? 'div' : 'label';
              const inner = component === 'radio' ? 'label' : 'span';
              const prose = host === 'prose' ? '<style>.review-prose label { display: block; align-items: center; line-height: 2; } .review-prose span { font-size: 18px; line-height: 2; }</style>' : '';
              run(`${key}/${component}/${host}/${mode}`, `${prose}<div class="review-prose"><${outer} class="pm-${component}-field" data-align="${label ? 'label' : 'description'}"><button class="pm-${component}" data-state="checked">${control}</button><input aria-hidden="true" type="${component === 'radio' ? 'radio' : 'checkbox'}" tabindex="-1" style="position:absolute;opacity:0;pointer-events:none;margin:0"><${inner} class="pm-${component}-text">${label}${description}</${inner}></${outer}></div>`, q => {
                const c = q(`.pm-${component}`), field = q(`.pm-${component}-field`), text = q(`.pm-${component}-text`), first = text.firstElementChild;
                const style = getComputedStyle(first);
                const lineHeight = parseFloat(style.lineHeight);
                const expectedLeading = label ? '--pm-leading-base' : '--pm-leading-tight';
                near(lineHeight, parseFloat(style.fontSize) * parseFloat(style.getPropertyValue(expectedLeading)), 'natural text leading');
                near(center(c), rect(first).top + lineHeight / 2, 'control vs first text line');
                const offset = center(c) - rect(field).top;
                if (mode === 'label') labelOnlyOffset = offset;
                if (label) near(offset, labelOnlyOffset, 'description or wrapping must not move control');
                if (description && label) assert(rect(q(`.pm-${component}-description`)).top >= rect(first).bottom, 'description starts below complete label');
                inside(text, fixture, 'field text'); noOverflow(text, 'field text');
                const indicator = c.firstElementChild;
                inside(indicator, c, 'indicator');
                if (component !== 'switch') near(center(indicator), center(c), 'indicator center');
              });
            }
          }
        }
        // Inline-size containment used to make the nav effectively zero-width
        // when it was a non-stretch flex child. Test the collapsed demo's
        // actual composition and responsive positions, not jsdom visibility.
        for (const collapsed of [true, false]) {
          const items = collapsed ? ['Home', '...', 'Components', 'Breadcrumb'] : ['Home', 'Workspace', 'Design system', 'Components', 'Breadcrumb'];
          const ancestorMenu = size => `<li class="pm-breadcrumb-responsive-overflow pm-breadcrumb-responsive-overflow-${size}"><button class="pm-breadcrumb-overflow-trigger">${svg(14)}</button></li><li class="pm-breadcrumb-responsive-separator pm-breadcrumb-responsive-separator-${size}">${svg(14)}</li>`;
          const path = items.map((item, i) => {
            const pos = i === 0 ? 'first' : i === items.length - 1 ? 'current' : i === items.length - 2 ? 'parent' : 'middle';
            const content = item === '...' ? `<span class="pm-breadcrumb-ellipsis">${svg(14)}</span>` : i === items.length - 1 ? `<span class="pm-breadcrumb-page"><span class="pm-breadcrumb-label">${item}</span></span>` : `<a class="pm-breadcrumb-link ${i === 0 ? 'pm-breadcrumb-root-link' : ''}" href="#">${i === 0 ? homeIcon : ''}<span class="pm-breadcrumb-label ${i === 0 ? 'pm-breadcrumb-root-label' : ''}">${item}</span></a>`;
            return `<li class="pm-breadcrumb-item" data-breadcrumb-position="${pos}">${content}</li>${pos !== 'current' ? `<li class="pm-breadcrumb-separator" data-after-position="${pos}">${svg(14)}</li>` : ''}${i === 0 ? `${collapsed ? '' : ancestorMenu('medium')}${ancestorMenu('narrow')}` : ''}`;
          }).join('');
          run(`${key}/breadcrumb/start-stack/${collapsed}`, `<div class="pm-stack" data-direction="column" data-align="start"><nav class="pm-breadcrumb"><ol class="pm-breadcrumb-list">${path}</ol></nav>${button('Collapse levels')}</div>`, q => {
            const nav = q('.pm-breadcrumb'), current = q('[data-breadcrumb-position="current"]');
            near(rect(nav).width, width, 'breadcrumb uses available width');
            const root = q('.pm-breadcrumb-root-link'), icon = q('.pm-breadcrumb-home-icon');
            near(center(icon), center(current), 'deep-path Home icon center');
            near(center(root), center(current), 'deep-path root link center');
            near(center(q('.pm-breadcrumb-separator')), center(current), 'deep-path separator center');
            if (width === 640) near(center(q('.pm-breadcrumb-root-label')), center(q('.pm-breadcrumb-page .pm-breadcrumb-label')), 'root and current text centers');
            assert(rect(current).width > 0, 'current location has visible space');
            if (width === 640) {
              for (const item of nav.querySelectorAll('.pm-breadcrumb-item')) assert(rect(item).width > 0, 'wide path level visible');
              assert(Boolean(nav.querySelector('.pm-breadcrumb-ellipsis')) === collapsed, 'explicit omission marker');
              assert(!rect(q('.pm-breadcrumb-responsive-overflow-narrow')).width, 'wide path must not collapse');
            } else {
              assert(rect(q('.pm-breadcrumb-responsive-overflow-narrow')).width > 0, 'narrow overflow remains available');
            }
            assert(rect(q('.pm-btn')).width < width, 'toggle stays content-sized');
          });
        }
        // Short paths must contribute intrinsic width in the MCP-style nested
        // header, rather than collapsing to an icon at the deep-path query.
        for (const composition of ['column', 'header', 'shrinking-header', 'growing-header']) {
          for (const labels of ['normal', 'long']) {
            // An unshrinkable nested flex group needs enough available space.
            if (composition === 'header' && (width < 320 || labels === 'long')) continue;
            const rootLabel = labels === 'normal' ? 'Developer MCP' : long;
            const pageLabel = labels === 'normal' ? 'Overview' : 'Current ' + long;
            const path = `<nav class="pm-breadcrumb" data-breadcrumb-short><ol class="pm-breadcrumb-list"><li class="pm-breadcrumb-item" data-breadcrumb-position="first"><a href="#" class="pm-breadcrumb-link pm-breadcrumb-root-link">${homeIcon}<span class="pm-breadcrumb-label pm-breadcrumb-root-label">${rootLabel}</span></a></li><li class="pm-breadcrumb-separator" data-after-position="first">${svg(14)}</li><li class="pm-breadcrumb-item" data-breadcrumb-position="current"><span class="pm-breadcrumb-page" aria-current="page"><span class="pm-breadcrumb-label">${pageLabel}</span></span></li></ol></nav>`;
            const header = `<div class="pm-stack" data-direction="row" data-gap="md" data-align="center" data-justify="between" data-wrap="wrap"><div class="pm-stack" data-direction="row" data-gap="sm" data-align="center" data-wrap="${composition === 'growing-header' ? 'nowrap' : 'wrap'}" ${composition === 'growing-header' ? 'data-grow data-shrink' : composition === 'shrinking-header' ? 'data-shrink' : ''}>${button('Sidebar', {icon:true})}${path}</div><div class="pm-stack" data-direction="row" data-align="center" data-gap="sm">${button('Documentation', {link:true})}</div></div>`;
            const html = composition === 'column' ? `<div class="pm-stack" data-direction="column" data-align="start">${path}</div>` : header;
            run(`${key}/breadcrumb/short/${composition}/${labels}`, html, q => {
              const nav = q('.pm-breadcrumb'), root = q('.pm-breadcrumb-root-link'), icon = q('.pm-breadcrumb-home-icon'), rootText = q('.pm-breadcrumb-root-label'), current = q('.pm-breadcrumb-page .pm-breadcrumb-label'), separator = q('.pm-breadcrumb-separator');
              inside(nav, fixture, 'short breadcrumb');
              inside(icon, nav, 'home icon'); inside(separator, nav, 'separator');
              // At 180px the growing left group shares space with a fixed
              // action and trigger. Only the icon/separator may fit; labels
              // remain in the DOM with the same accessible link name.
              if (!(composition === 'growing-header' && width === 180)) assert(rect(rootText).width > 0 && rect(current).width > 0, 'both short path labels have visible space');
              near(center(icon), center(current), 'home icon vs current text center');
              near(center(rootText), center(current), 'root vs current text center');
              near(center(root), center(current), 'root link vs current text center');
              near(center(separator), center(current), 'separator vs current text center');
              noOverflow(q('.pm-breadcrumb-list'), 'short breadcrumb');
              if (width >= 320 && labels === 'normal' && (composition !== 'growing-header' || width === 640)) {
                noOverflow(rootText, 'fitting root label'); noOverflow(current, 'fitting current label');
                assert(rect(nav).width < width, 'short path stays content-sized');
              }
              if (composition !== 'column' && width === 640 && labels === 'normal') near(center(q('.pm-btn')), center(nav), 'trigger vs breadcrumb center');
            });
          }
        }
        if (width >= 320) {
          for (const density of ['comfortable', 'compact']) {
            const compact = density === 'compact';
            const subtitle = 'Quick-add, selection and read-only ports';
            run(`${key}/graph/node-shell/${density}`, `<div class="pm-graph-node" data-density="${density}" data-tone="accent" data-output-count="2"><div class="pm-stack pm-graph-node__header" data-direction="row" data-align="center" data-gap="sm"><div class="pm-stack pm-graph-node__title-wrap" data-direction="column" data-align="stretch" data-gap="xs"><span class="pm-typography-text pm-graph-node__title" data-size="${compact ? 'xs' : 'sm'}" data-weight="semibold" data-color="default" data-leading="tight">Review</span><span class="pm-typography-text pm-graph-node__subtitle" data-size="xs" data-weight="regular" data-color="muted" data-leading="tight" ${compact ? 'data-truncate' : ''}>${subtitle}</span></div></div></div>`, q => {
              const shell = q('.pm-graph-node'), header = q('.pm-graph-node__header'), title = q('.pm-graph-node__title'), sub = q('.pm-graph-node__subtitle'), group = q('.pm-graph-node__title-wrap');
              const titleStyle = getComputedStyle(title), subStyle = getComputedStyle(sub);
              near(parseFloat(titleStyle.fontSize), parseFloat(titleStyle.getPropertyValue(compact ? '--pm-text-xs' : '--pm-text-sm')), 'node title font size');
              near(parseFloat(titleStyle.fontWeight), parseFloat(titleStyle.getPropertyValue('--pm-font-weight-semibold')), 'node title weight');
              near(parseFloat(subStyle.fontSize), parseFloat(subStyle.getPropertyValue('--pm-text-xs')), 'node subtitle font size');
              near(center(group), center(header), 'header content vertical center');
              assert(rect(shell).height >= 96 - tolerance, 'multiport space preserved');
              assert(parseFloat(getComputedStyle(shell).borderInlineStartWidth) > parseFloat(getComputedStyle(shell).borderInlineEndWidth), 'accent belongs to shell');
              near(parseFloat(getComputedStyle(header).borderInlineStartWidth), 0, 'no nested header border');
              assert(subStyle.whiteSpace === (compact ? 'nowrap' : 'normal'), 'subtitle density wrapping contract');
              inside(group, header, 'node header content');
              if (!compact) noOverflow(sub, 'comfortable subtitle');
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
        // The native-element host rules intentionally have no cascade layer.
        // This models ordinary documentation/prose styling, not !important or
        // arbitrary consumer overrides. Unrelated native elements must retain it.
        const prose = document.createElement('style');
        prose.textContent = '.geometry-prose kbd { background: rgb(1, 2, 3); color: rgb(4, 5, 6); border: 3px solid; padding: 8px; box-shadow: 0 0 2px; font-size: 20px; } .geometry-prose ul { padding-inline-start: 40px; margin-block-start: 18px; list-style: disc; }';
        document.head.append(prose);
        fixture.classList.add('geometry-prose');
        for (const variant of ['default','primary','secondary','success','warning','danger','info']) {
          for (const size of ['sm','md','lg']) {
            run(`${key}/kbd/${variant}/${size}`, `<kbd data-slot="kbd" class="pm-kbd" data-size="${size}" data-variant="${variant}">Esc</kbd> <kbd data-slot="kbd" class="pm-kbd" data-size="${size}" data-variant="${variant}"><kbd class="pm-kbd-key">Ctrl</kbd><span class="pm-kbd-separator">+</span><kbd class="pm-kbd-key">K</kbd></kbd><kbd class="foreign-kbd">Host</kbd>`, q => {
              const [single, group] = fixture.querySelectorAll('.pm-kbd');
              const nested = group.querySelector('kbd');
              const singleStyle = getComputedStyle(single), nestedStyle = getComputedStyle(nested), groupStyle = getComputedStyle(group);
              assert(groupStyle.backgroundColor === 'rgba(0, 0, 0, 0)', 'shortcut wrapper has a second keycap');
              near(parseFloat(groupStyle.borderTopWidth), 0, 'wrapper border');
              assert(singleStyle.backgroundColor === nestedStyle.backgroundColor && singleStyle.color === nestedStyle.color, 'single and nested semantic variants differ');
              const expected = document.createElement('span');
              const badge = variant === 'primary' ? 'default' : variant === 'danger' ? 'destructive' : variant;
              expected.style.backgroundColor = variant === 'default' ? 'var(--pm-kbd-key-bg)' : `var(--pm-badge-${badge}-bg)`;
              fixture.append(expected);
              assert(singleStyle.backgroundColor === getComputedStyle(expected).backgroundColor, 'variant color overridden');
              assert(singleStyle.backgroundColor !== 'rgb(1, 2, 3)', 'host style overrode keycap');
              assert(getComputedStyle(q('.foreign-kbd')).backgroundColor === 'rgb(1, 2, 3)', 'host kbd style must remain intact');
              const token = size === 'sm' ? '--pm-text-xs' : size === 'lg' ? '--pm-text-md' : '--pm-text-sm';
              near(parseFloat(singleStyle.fontSize), parseFloat(singleStyle.getPropertyValue(token)), 'token font size');
            });
          }
        }
        run(`${key}/list/host-padding`, '<ul class="pm-list" data-slot="list"><li class="pm-list-item"><div class="pm-list-main">List row</div></li></ul><ul class="host-ul"><li>Host list</li></ul>', q => {
          const list = q('.pm-list'), style = getComputedStyle(list);
          near(parseFloat(style.paddingInlineStart),0,'list inline padding');
          near(parseFloat(style.paddingInlineEnd),0,'list inline end padding');
          near(parseFloat(style.marginBlockStart),0,'list block margin');
          assert(style.listStyleType === 'none','list marker reset');
          near(parseFloat(getComputedStyle(q('.host-ul')).paddingInlineStart),40,'host list remains styled');
        });
        fixture.classList.remove('geometry-prose');
        prose.remove();
        for (const hostSize of ['16px','24px']) {
          run(`${key}/calendar/font/${hostSize}`, `<div style="font-size:${hostSize}"><div class="pm-calendar"><button class="pm-calendar-event">Month</button><div style="position:relative;height:60px"><button class="pm-calendar-time-event">Week/day</button></div><button class="pm-calendar-agenda-event"><span class="pm-calendar-agenda-time">10:00</span><span class="pm-calendar-agenda-title">Agenda</span></button></div></div>`, q => {
            for (const [selector,token] of [['.pm-calendar-event','--pm-text-xs'],['.pm-calendar-time-event','--pm-text-xs'],['.pm-calendar-agenda-title','--pm-text-sm'],['.pm-calendar-agenda-time','--pm-text-sm']]) {
              const style=getComputedStyle(q(selector)); near(parseFloat(style.fontSize),parseFloat(style.getPropertyValue(token)),selector);
            }
            inside(q('.pm-calendar-time-event'), q('.pm-calendar'), 'time event including border');
          });
        }
        for (const variant of ['solid','underline']) {
          const controls = `<button class="pm-tabs-scroll-control">${svg(16)}</button>`;
          const tabMarkup = Array.from({length:6},(_,i)=>`<button role="tab" class="pm-tabs-trigger" data-state="${i===0?'active':'inactive'}" data-orientation="horizontal">Section ${i+1} with a long name</button>`).join('');
          run(`${key}/tabs/${variant}/overflow`, `<div class="pm-tabs" data-orientation="horizontal"><div class="pm-tabs-strip"><div class="pm-tabs-list" data-orientation="horizontal" data-variant="${variant}" role="tablist">${tabMarkup}</div></div></div>`, q => {
            const shell=q('.pm-tabs-strip'), list=q('.pm-tabs-list');
            assert(readTabOverflow(shell,list).visible,'overflow not detected');
            shell.insertAdjacentHTML('afterbegin',controls); shell.insertAdjacentHTML('beforeend',controls+controls);
            const tabs=Array.from(list.children);
            assert(readTabOverflow(shell,list).after && !readTabOverflow(shell,list).before,'wrong logical initial position');
            noOverflow(shell,'navigation strip');
            for (const control of shell.querySelectorAll('.pm-tabs-scroll-control')) inside(control,shell,'scroll control');
            scrollTabs(list,1); assert(readTabOverflow(shell,list).before,'forward did not scroll');
            revealTab(list,tabs.at(-1));
            const last=rect(tabs.at(-1)), view=rect(list);
            assert(dir==='rtl'?last.right<=view.right+tolerance:last.left>=view.left-tolerance,'last active tab not revealed');
            revealTab(list,tabs[0]);
            assert(!readTabOverflow(shell,list).before,'reveal first did not reach logical start');
            // Even with controls reserving space, expanding the host removes overflow UI.
            shell.style.inlineSize='2000px';
            assert(!readTabOverflow(shell,list).visible,'stale controls after widening');
          });
          run(`${key}/tabs/${variant}/fit`, `<div class="pm-tabs-strip"><div class="pm-tabs-list" data-orientation="horizontal" data-variant="${variant}"><button class="pm-tabs-trigger">A</button><button class="pm-tabs-trigger">B</button></div></div>`, q=>{
            assert(!readTabOverflow(q('.pm-tabs-strip'),q('.pm-tabs-list')).visible,'unnecessary overflow navigation');
            assert(getComputedStyle(q('.pm-tabs-list')).maskImage === 'none','permanent mask hides fitting tabs');
          });
        }
        for (const layout of ['left','alternate']) {
          for (const mode of ['plain','grouped','virtualized']) {
            const event = (index, leading, isLast, position) => {
              const content=`<div class="pm-timeline-content"><div class="pm-timeline-title">Event ${index}</div><div class="pm-timeline-description">${index===0?long: 'Short'}</div></div>`;
              return `<div class="pm-timeline-item" data-index="${index}" data-layout="${layout}" data-orientation="horizontal" data-marker-size="${['sm','lg','md'][index%3]}" ${position===undefined?'':`style="position:absolute;top:0;inset-inline-start:${position}px;height:100%"`}><div class="pm-timeline-left">${leading?content:''}</div><div class="pm-timeline-separator"><div class="pm-timeline-dot"><div class="pm-timeline-dot-inner"></div></div>${isLast?'':'<div class="pm-timeline-connector" data-line-style="solid"></div>'}</div><div class="pm-timeline-right">${leading?'':content}</div></div>`;
            };
            const alt=layout==='alternate';
            const body=mode==='grouped'?`<div class="pm-timeline-group" style="grid-column:span 2"><div class="pm-timeline-group-header"><div class="pm-timeline-group-title">First group</div></div>${event(0,alt,false)}${event(1,false,true)}</div><div class="pm-timeline-group" style="grid-column:span 1"><div class="pm-timeline-group-header"><div class="pm-timeline-group-title">Second group</div></div>${event(2,alt,true)}</div>`:mode==='virtualized'?`<div style="position:relative;width:600px;height:100%">${event(0,alt,false,0)}${event(1,false,false,200)}${event(2,alt,true,400)}</div>`:event(0,alt,false)+event(1,false,false)+event(2,alt,true);
            run(`${key}/timeline/horizontal/${layout}/${mode}`, `<div class="pm-timeline ${mode==='virtualized'?'pm-timeline-virtualized':''}" data-orientation="horizontal" data-layout="${layout}" ${mode==='grouped'?'data-grouped="true"':''} ${mode==='virtualized'?'data-virtualized="true" style="height:300px"':''}>${body}</div>`,q=>{
              const timeline=q('.pm-timeline');
              const markers=Array.from(timeline.querySelectorAll('.pm-timeline-dot'));
              const items=Array.from(timeline.querySelectorAll('.pm-timeline-item'));
              markers.forEach(marker=>near(center(marker),center(markers[0]),'shared marker axis'));
              const content=items.map(item=>item.querySelector('.pm-timeline-content'));
              if (alt) {
                for (const index of [0,2]) {
                  const track=items[index].querySelector('.pm-timeline-left');
                  assert(rect(track).bottom<=rect(markers[index]).top+tolerance,'upper track overlaps marker');
                  if (mode==='virtualized' && track.scrollHeight>track.clientHeight+tolerance) {
                    assert(getComputedStyle(track).overflowY==='auto','long event cannot scroll');
                    track.scrollTop=track.scrollHeight;
                    assert(track.scrollTop>0,'last event lines are unreachable');
                  }
                  assert(rect(content[index]).bottom<=rect(markers[index]).top+tolerance,'upper content not reachable above axis');
                }
              } else assert(rect(content[0]).top>=rect(markers[0]).bottom-tolerance,'standard content not below axis');
              assert(rect(content[1]).top>=rect(markers[1]).bottom-tolerance,'second content not below axis');
              assert(dir==='rtl'?rect(markers[0]).left>rect(markers[1]).left:rect(markers[0]).left<rect(markers[1]).left,'wrong horizontal direction');
              for (const connector of timeline.querySelectorAll('.pm-timeline-connector')) near(center(connector),center(markers[0]),'connector axis');
              if(width<600) assert(timeline.scrollWidth>=600-tolerance,'timeline cannot scroll through all columns');
            });
          }
        }
        // Fixed Sidebar is a standalone application shell, not necessarily a
        // child of the Platform Topbar. The viewport is 960 x 800 in the runner.
        // Exercise explicit host offsets as well as embedded previews; the
        // latter must never use the viewport offset to position their panel.
        if (width === 640) {
          for (const position of ['fixed', 'embedded']) {
            for (const side of ['left', 'right']) {
              for (const mode of ['offcanvas', 'icon', 'none']) {
                for (const state of mode === 'none' ? ['expanded'] : ['expanded', 'collapsed']) {
                  for (const offset of ['default', 'topbar', 'custom']) {
                    const override = offset === 'default' ? '' : `;--pm-sidebar-top-offset:${offset === 'topbar' ? 'var(--pm-topbar-height)' : '72px'}`;
                    const height = position === 'fixed' ? 'min-height:100dvh' : 'height:320px';
                    run(`${key}/sidebar/${position}/${side}/${mode}/${state}/${offset}`, `<div class="pm-sidebar-wrapper" style="${height}${override}"><aside class="pm-sidebar-root" data-position="${position}" data-side="${side}" data-variant="sidebar" data-collapsible="${mode}" data-state="${state}"><div class="pm-sidebar-gap"></div><div class="pm-sidebar-container"><div class="pm-sidebar-inner"><div class="pm-sidebar-header" data-has-icon="true"><div class="pm-sidebar-header-row"><span class="pm-sidebar-brand-icon">${svg(24)}</span><span class="pm-sidebar-brand">Plugmatica</span></div></div><div class="pm-sidebar-content"><div class="pm-sidebar-group">Navigation</div></div><div class="pm-sidebar-footer">Footer</div></div></div></aside><main class="pm-sidebar-inset">Main content</main></div>`, q => {
                      const wrapper = q('.pm-sidebar-wrapper'), panel = q('.pm-sidebar-container'), gap = q('.pm-sidebar-gap'), inner = q('.pm-sidebar-inner');
                      if (position === 'fixed') {
                        const expected = offset === 'default' ? 0 : offset === 'topbar' ? parseFloat(getComputedStyle(wrapper).getPropertyValue('--pm-topbar-height')) : 72;
                        near(rect(panel).top, expected, 'fixed sidebar top offset');
                        near(rect(panel).bottom, window.innerHeight, 'fixed sidebar reaches viewport bottom');
                        near(rect(gap).height, window.innerHeight - expected, 'fixed gap reserves matching height');
                      } else {
                        near(rect(panel).top, rect(wrapper).top, 'embedded sidebar starts at its host');
                        near(rect(panel).bottom, rect(wrapper).bottom, 'embedded sidebar fills bounded host');
                        assert(getComputedStyle(gap).display === 'none', 'embedded sidebar must not reserve a viewport gap');
                      }
                      inside(q('.pm-sidebar-header'), inner, 'header within panel');
                      inside(q('.pm-sidebar-footer'), inner, 'footer within panel');
                      near(rect(q('.pm-sidebar-footer')).bottom, rect(inner).bottom, 'footer reaches panel bottom');
                    });
                  }
                }
              }
            }
          }
        }
        fixture.remove();
      }
    }
  }
  return { cases, failures };
}
