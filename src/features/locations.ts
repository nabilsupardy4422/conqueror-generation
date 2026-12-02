import { ALUMNI_CITIES } from '../data/alumni.ts';

export function initLocations(): void {
  const sebaranNodes = document.getElementById('sebaranNodes');
  const sebaranLegend = document.getElementById('sebaranLegend');
  const SVG_NS = 'http://www.w3.org/2000/svg';

  if (sebaranNodes && ALUMNI_CITIES.length) {
    const cx = 400, cy = 400;
    const radii = [130, 210, 290];
    const total = ALUMNI_CITIES.length;

    ALUMNI_CITIES.forEach((city, i) => {
      const angle = (i / total) * Math.PI * 2 - Math.PI / 2;
      const radius = radii[i % radii.length] ?? 130;
      const x = cx + radius * Math.cos(angle);
      const y = cy + radius * Math.sin(angle);

      // Connecting line
      const line = document.createElementNS(SVG_NS, 'line');
      line.setAttribute('x1', String(cx)); line.setAttribute('y1', String(cy));
      line.setAttribute('x2', String(x)); line.setAttribute('y2', String(y));
      line.setAttribute('class', 'sebaran-node__line');
      sebaranNodes.appendChild(line);

      // Pulsing halo behind the dot
      const pulse = document.createElementNS(SVG_NS, 'circle');
      pulse.setAttribute('cx', String(x)); pulse.setAttribute('cy', String(y)); pulse.setAttribute('r', String(8));
      pulse.setAttribute('class', 'sebaran-node__dot-pulse');
      pulse.style.animationDelay = (i * 0.25) + 's';
      sebaranNodes.appendChild(pulse);

      // Dot
      const dot = document.createElementNS(SVG_NS, 'circle');
      dot.setAttribute('cx', String(x)); dot.setAttribute('cy', String(y)); dot.setAttribute('r', String(7));
      dot.setAttribute('class', 'sebaran-node__dot');
      sebaranNodes.appendChild(dot);

      // Label alignment depends on which side of the hub it sits
      const isRight = x >= cx;
      const anchor = Math.abs(x - cx) < 12 ? 'middle' : (isRight ? 'start' : 'end');
      const labelOffset = Math.abs(x - cx) < 12 ? 0 : (isRight ? 12 : -12);
      const vOffset = y < cy ? -14 : 22;

      const cityText = document.createElementNS(SVG_NS, 'text');
      cityText.setAttribute('x', String(x + labelOffset));
      cityText.setAttribute('y', String(y + vOffset));
      cityText.setAttribute('text-anchor', anchor);
      cityText.setAttribute('class', 'sebaran-node__city');
      cityText.textContent = city.name;
      sebaranNodes.appendChild(cityText);

      const countText = document.createElementNS(SVG_NS, 'text');
      countText.setAttribute('x', String(x + labelOffset));
      countText.setAttribute('y', String(y + vOffset + 14));
      countText.setAttribute('text-anchor', anchor);
      countText.setAttribute('class', 'sebaran-node__count');
      countText.textContent = city.count + ' Alumni';
      sebaranNodes.appendChild(countText);
    });
  }

  if (sebaranLegend && ALUMNI_CITIES.length) {
    const fragment = document.createDocumentFragment();
    ALUMNI_CITIES.forEach(city => {
      const pill = document.createElement('span');
      pill.className = 'sebaran-pill';
      pill.innerHTML = `<strong>${city.name}</strong><span>${city.count}</span>`;
      fragment.appendChild(pill);
    });
    sebaranLegend.replaceChildren(fragment);
  }
}
