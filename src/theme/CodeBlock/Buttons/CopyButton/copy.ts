// Keep shell commands as plain text, including blank lines and indentation.
export async function copyCode(source: string, button: HTMLElement): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(source);
    return true;
  } catch {
    // Some local previews and embedded browsers block the Clipboard API.
    const field = document.createElement('textarea');
    field.value = source;
    field.readOnly = true;
    field.setAttribute('aria-label', 'Code to copy manually');
    field.style.cssText = 'position:fixed;left:-10000px;top:0';
    document.body.append(field);
    field.focus({preventScroll: true});
    field.select();

    let copied = false;
    try {
      copied = document.execCommand?.('copy') === true;
    } catch {
      // Leave the original source selected for keyboard copy below.
    }
    if (copied) {
      field.remove();
      button.focus({preventScroll: true});
    } else {
      field.style.cssText = 'display:block;width:100%;font:inherit;white-space:pre';
      field.rows = Math.min(8, source.split('\n').length);
      const block = button.closest('.theme-code-block') ?? button;
      block.after(field);
      field.focus();
      field.select();
      field.addEventListener('blur', () => field.remove(), {once: true});
    }
    return copied;
  }
}
