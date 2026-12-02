/** 案例卡片保留可用的锚点；JS 只为同一份正文增加弹窗阅读方式。 */
export function initCaseEvidence(): void {
  let returnFocus: HTMLAnchorElement | null = null;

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

  const open = (detail: HTMLElement, trigger?: HTMLAnchorElement): void => {
    const dialog = currentDialog();
    const content = dialog?.querySelector<HTMLElement>('[data-case-dialog-content]');
    if (!dialog || !content) return;
    const clone = detail.cloneNode(true) as HTMLElement;
    clone.removeAttribute('id');
    clone.querySelector('h3')?.setAttribute('id', 'case-dialog-title');
    content.replaceChildren(clone);
    dialog.setAttribute('aria-labelledby', 'case-dialog-title');
    dialog.removeAttribute('aria-label');
    returnFocus = trigger ?? document.querySelector<HTMLAnchorElement>(`a[href="#${detail.id}"]`);
    if (!dialog.open) dialog.showModal();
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
    if (event.target instanceof HTMLDialogElement && event.target.matches('[data-case-dialog]')) {
      event.target.close();
    }
  });

  document.addEventListener(
    'close',
    (event) => {
      if (
        !(event.target instanceof HTMLDialogElement) ||
        !event.target.matches('[data-case-dialog]')
      )
        return;
      if (targetFromHash()) history.replaceState(null, '', location.pathname + location.search);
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
