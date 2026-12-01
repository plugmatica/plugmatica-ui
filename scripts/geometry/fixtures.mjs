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
        fixture.remove();
      }
    }
  }
  return { cases, failures };
}
