import './style.css';
import { gsap } from 'gsap';

document.addEventListener('DOMContentLoaded', () => {
  const titolo = document.querySelector('.js-titolo');
  if (!titolo) return;

  gsap.to(titolo, {
    opacity: 1,
    y: 0,
    duration: 1,
    ease: 'power3.out',
  });
});
