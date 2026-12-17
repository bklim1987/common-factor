import type { DragEvent as ReactDragEvent } from 'react';

/** Create a temporary drag image for HTML5 DnD, then remove it. */
function attachGhost(
  ghost: HTMLElement,
  e: ReactDragEvent,
  offsetX: number,
  offsetY: number,
) {
  document.body.appendChild(ghost);
  e.dataTransfer.setDragImage(ghost, offsetX, offsetY);
  requestAnimationFrame(() => document.body.removeChild(ghost));
}

export function setNumberDragGhost(
  e: ReactDragEvent,
  num: number,
  accentColor: string,
) {
  const ghost = document.createElement('div');
  ghost.style.cssText = `
    position: fixed; top: -1000px; left: -1000px;
    width: 56px; height: 56px; border-radius: 50%;
    display: flex; align-items: center; justify-content: center;
    background-color: ${accentColor};
    color: #ffffff; font-weight: bold; font-size: 20px;
    opacity: 0.85; box-shadow: 0 4px 12px rgba(0,0,0,0.3);
  `;
  ghost.textContent = String(num);
  attachGhost(ghost, e, 28, 28);
}

export function setMultiplierDragGhost(
  e: ReactDragEvent,
  card: number,
  accentColor: string,
) {
  const ghost = document.createElement('div');
  ghost.style.cssText = `
    position: fixed;
    top: -1000px;
    left: -1000px;
    width: 48px;
    height: 48px;
    display: flex;
    align-items: center;
    justify-content: center;
    background-color: ${accentColor}80;
    border: 2px solid ${accentColor};
    color: #ffffff;
    font-weight: bold;
    font-size: 14px;
    clip-path: polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%);
    opacity: 0.9;
  `;
  ghost.textContent = `×${card}`;
  attachGhost(ghost, e, 24, 24);
}
