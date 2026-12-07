// toast.js — transient message line for STARWARD ATLAS (e.g. INSUFFICIENT FUEL).
let timer = null;
export function showToast(root, message, kind = 'info') {
  if (!root) return;
  root.textContent = message;
  root.dataset.kind = kind;
  root.classList.add('toast-show');
  if (timer) clearTimeout(timer);
  timer = setTimeout(() => { root.classList.remove('toast-show'); }, 2600);
}
export function mountToast(root) {
  if (root && !root.classList.contains('toast')) root.classList.add('toast');
  return { show: (msg, kind) => showToast(root, msg, kind) };
}
export default { showToast, mountToast };
