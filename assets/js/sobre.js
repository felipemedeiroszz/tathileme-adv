(function(){
  const container = document.querySelector('.about-slideshow-container');
  if(!container) return;
  const slides = Array.from(container.querySelectorAll('.about-slide'));
  let index = 0;
  const show = (n) => {
    slides.forEach((s,i)=> s.classList.toggle('active', i===n));
  };
  show(index);
  const intervalMs = 1000; // troca a cada 1 segundo
  setInterval(() => {
    index = (index + 1) % slides.length;
    show(index);
  }, intervalMs);
})();