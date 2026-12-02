/** 案例卡片保留可用的锚点；JS 只为同一份正文增加弹窗阅读方式。 */
export function initCaseEvidence(): void {
  let returnFocus: HTMLAnchorElement | null = null;
  let slides: HTMLElement[] = [];
  let pageIndex = 0;
  let touchStart: { x: number; y: number } | null = null;

  const targetFromHash = (): HTMLElement | null => {
    let id: string;
    try {
      id = decodeURIComponent(location.hash.slice(1));
    } catch {
      return null;
    }
    if (!/^case-[a-z0-9-]+$/.test(id)) return null;
    const target = document.getElementById(id);
    return target?.classList.contains('fde-guide__case-detail') ? target : null;
  };

  const currentDialog = (): HTMLDialogElement | null =>
    document.querySelector<HTMLDialogElement>('[data-case-dialog]');

  const showPage = (index: number): void => {
    const dialog = currentDialog();
    if (!dialog || index < 0 || index >= slides.length) return;
    pageIndex = index;
    slides.forEach((slide, i) => {
      slide.hidden = i !== index;
    });
    slides[index].scrollTop = 0;
    slides[index]
      .querySelectorAll<HTMLElement>('.fde-slide__panel, .fde-slide__table-scroll')
      .forEach((part) => {
        part.scrollTop = 0;
        part.scrollLeft = 0;
      });
    const prev = dialog.querySelector<HTMLButtonElement>('[data-case-prev]');
    const next = dialog.querySelector<HTMLButtonElement>('[data-case-next]');
    if (prev) prev.disabled = index === 0;
    if (next) next.disabled = index === slides.length - 1;
    const counter = dialog.querySelector<HTMLElement>('[data-case-counter]');
    if (counter) counter.textContent = `${index + 1} / ${slides.length}`;
    if (document.activeElement === prev && prev?.disabled) next?.focus();
    if (document.activeElement === next && next?.disabled) prev?.focus();
    dialog.scrollTop = 0;
  };

  const open = (detail: HTMLElement, trigger?: HTMLAnchorElement): void => {
    const dialog = currentDialog();
    const content = dialog?.querySelector<HTMLElement>('[data-case-dialog-content]');
    const deck = detail.querySelector<HTMLElement>('[data-case-deck]');
    if (!dialog || !content || !deck) return;
    const clone = deck.cloneNode(true) as HTMLElement;
    content.replaceChildren(clone);
    slides = Array.from(clone.querySelectorAll<HTMLElement>('[data-case-slide]'));
    const title = dialog.querySelector<HTMLElement>('[data-case-dialog-title]');
    if (title) title.textContent = detail.querySelector('h3')?.textContent ?? '案例详情';
    const source = dialog.querySelector<HTMLElement>('[data-case-source]');
    if (source)
      source.textContent = detail.querySelector('.fde-guide__fineprint')?.textContent ?? '';
    returnFocus = trigger ?? document.querySelector<HTMLAnchorElement>(`a[href="#${detail.id}"]`);
    if (!dialog.open) dialog.showModal();
    showPage(0);
    dialog.querySelector<HTMLButtonElement>('[data-case-close]')?.focus();
  };

  if (!currentDialog()) return;
  document.documentElement.classList.add('has-case-dialog');

  document.addEventListener('click', (event) => {
    if (!(event.target instanceof Element)) return;
    const trigger = event.target.closest<HTMLAnchorElement>('[data-case-open]');
    if (trigger) {
      const id = trigger.hash.slice(1);
      const detail = document.getElementById(id);
      if (!detail?.classList.contains('fde-guide__case-detail')) return;
      event.preventDefault();
      history.pushState(null, '', trigger.hash);
      open(detail, trigger);
      return;
    }

    const closeButton = event.target.closest('[data-case-close]');
    if (closeButton) {
      closeButton.closest('dialog')?.close();
      return;
    }
    if (event.target.closest('[data-case-prev]')) {
      showPage(pageIndex - 1);
      return;
    }
    if (event.target.closest('[data-case-next]')) {
      showPage(pageIndex + 1);
      return;
    }
    if (event.target instanceof HTMLDialogElement && event.target.matches('[data-case-dialog]')) {
      event.target.close();
    }
  });

  document.addEventListener('keydown', (event) => {
    if (!currentDialog()?.open || event.target instanceof HTMLInputElement) return;
    if (event.target instanceof Element && event.target.closest('.fde-slide__table-scroll')) return;
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      showPage(pageIndex - 1);
    }
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      showPage(pageIndex + 1);
    }
  });

  const dialogContent = currentDialog()?.querySelector<HTMLElement>('[data-case-dialog-content]');
  dialogContent?.addEventListener(
    'touchstart',
    (event) => {
      touchStart = null;
      if (event.target instanceof Element && event.target.closest('.fde-slide__table-scroll'))
        return;
      const touch = event.changedTouches[0];
      if (touch) touchStart = { x: touch.clientX, y: touch.clientY };
    },
    { passive: true },
  );
  dialogContent?.addEventListener(
    'touchend',
    (event) => {
      if (!touchStart) return;
      const touch = event.changedTouches[0];
      if (!touch) return;
      const dx = touch.clientX - touchStart.x;
      const dy = touch.clientY - touchStart.y;
      touchStart = null;
      if (Math.abs(dx) > 65 && Math.abs(dx) > Math.abs(dy) * 1.5)
        showPage(pageIndex + (dx < 0 ? 1 : -1));
    },
    { passive: true },
  );

  document.addEventListener(
    'close',
    (event) => {
      if (
        !(event.target instanceof HTMLDialogElement) ||
        !event.target.matches('[data-case-dialog]')
      )
        return;
      if (targetFromHash()) history.replaceState(null, '', location.pathname + location.search);
      slides = [];
      returnFocus?.focus();
      returnFocus = null;
    },
    true,
  );

  window.addEventListener('hashchange', () => {
    const detail = targetFromHash();
    if (detail) open(detail);
    else currentDialog()?.close();
  });

  const directLink = targetFromHash();
  if (directLink) open(directLink);
}
