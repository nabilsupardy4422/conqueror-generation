import { ALUMNI_NAMES } from '../data/alumni.ts';

export function initAlumni(): void {
  document.querySelectorAll<HTMLElement>('[data-alumni-count]').forEach(el => {
    el.textContent = String(ALUMNI_NAMES.length);
    if (el.hasAttribute('data-count')) el.dataset.count = String(ALUMNI_NAMES.length);
  });
  const namesGrid = document.getElementById('namesGrid');
  if (namesGrid) {
    const fragment = document.createDocumentFragment();
    ALUMNI_NAMES.forEach((name, i) => {
      const item = document.createElement('div');
      item.className = 'name-item';
      item.innerHTML = `
        <span class="name-item__index">${String(i + 1).padStart(2, '0')}</span>
        <span class="name-item__name">${name}</span>
      `;
      fragment.appendChild(item);
    });
    namesGrid.replaceChildren(fragment);
  }
}
