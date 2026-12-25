/* AulaPE - fachada leve de videoaula nas paginas estaticas de curso.
   O player (youtube-nocookie) so carrega ao clicar em assistir. */
(function () {
  'use strict';
  document.querySelectorAll('.ap-video-btn[data-video]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var wrap = document.createElement('div');
      wrap.style.cssText = 'position:relative;padding-top:56.25%;border-radius:14px;overflow:hidden;background:#000';
      var iframe = document.createElement('iframe');
      iframe.src = 'https://www.youtube-nocookie.com/embed/' +
        encodeURIComponent(btn.getAttribute('data-video')) + '?autoplay=1&rel=0';
      iframe.title = btn.getAttribute('data-titulo') || 'Videoaula';
      iframe.loading = 'lazy';
      iframe.allow = 'accelerometer; autoplay; encrypted-media; picture-in-picture';
      iframe.allowFullscreen = true;
      iframe.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;border:0';
      wrap.appendChild(iframe);
      btn.replaceWith(wrap);
    });
  });
})();
