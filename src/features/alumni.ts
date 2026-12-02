import { ALUMNI_NAMES } from '../data/alumni.ts';

export function syncAlumniCounts(): void {
  document.querySelectorAll<HTMLElement>('[data-alumni-count]').forEach(el => {
    el.textContent = String(ALUMNI_NAMES.length);
    if (el.hasAttribute('data-count')) el.dataset.count = String(ALUMNI_NAMES.length);
  });
}

export function initAlumni(): void {
  syncAlumniCounts();
  const namesGrid = document.getElementById('namesGrid');
  if (namesGrid) {
    const fragment = document.createDocumentFragment();
    ALUMNI_NAMES.forEach((name, i) => {
      const item = document.createElement('div');
      item.className = 'name-item';
      item.setAttribute('role', 'listitem');
      item.innerHTML = `
        <span class="name-item__index">${String(i + 1).padStart(2, '0')}</span>
        <span class="name-item__name">${name}</span>
      `;
      fragment.appendChild(item);
    });
    namesGrid.replaceChildren(fragment);
    const search = document.querySelector<HTMLInputElement>('#alumniSearch');
    const reset = document.getElementById('alumniReset');
    const status = document.getElementById('alumniStatus');
    const empty = document.getElementById('alumniEmpty');
    const tools = document.getElementById('directoryTools');
    if (!search || !reset || !status || !empty || !tools) return;
    const entries = [...namesGrid.querySelectorAll<HTMLElement>('.name-item')];
    const normalize = (value: string): string => value.trim().toLocaleLowerCase('id').replace(/\s+/g, ' ');
    const filter = (): void => {
      const query = normalize(search.value);
      let count = 0;
      entries.forEach((entry, index) => {
        const visible = normalize(ALUMNI_NAMES[index] ?? '').includes(query);
        entry.hidden = !visible;
        if (visible) count++;
      });
      status.textContent = `${count} dari ${ALUMNI_NAMES.length} alumni`;
      empty.hidden = count > 0;
    };
    search.addEventListener('input', filter);
    reset.addEventListener('click', () => { search.value = ''; filter(); search.focus(); });
    tools.hidden = false;
  }
}
