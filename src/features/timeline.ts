export function initTimeline(): () => void {
  const timelineTrack = document.querySelector<HTMLElement>('.timeline__track');
  const timelineFill = document.getElementById('timelineFill');

  return function updateTimelineFill() {
    if (!timelineTrack || !timelineFill) return;
    const rect = timelineTrack.getBoundingClientRect();
    const winH = window.innerHeight;
    const total = rect.height;
    const visibleProgress = winH * 0.75 - rect.top;
    const pct = Math.max(0, Math.min(1, visibleProgress / total));
    timelineFill.style.height = (pct * 100) + '%';
  }
}
