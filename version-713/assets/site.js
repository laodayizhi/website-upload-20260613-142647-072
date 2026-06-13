(function () {
  var header = document.querySelector('.site-header');
  var toggle = document.querySelector('.nav-toggle');
  var menu = document.querySelector('.nav-menu');

  function updateHeader() {
    if (!header) {
      return;
    }
    header.classList.toggle('is-scrolled', window.scrollY > 16);
  }

  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });

  if (toggle && menu) {
    toggle.addEventListener('click', function () {
      var open = menu.classList.toggle('is-open');
      toggle.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  var slider = document.querySelector('[data-hero-slider]');
  if (slider) {
    var slides = Array.prototype.slice.call(slider.querySelectorAll('.hero-slide'));
    var dots = Array.prototype.slice.call(slider.querySelectorAll('.hero-dot'));
    var index = 0;

    function showSlide(next) {
      if (!slides.length) {
        return;
      }
      index = (next + slides.length) % slides.length;
      slides.forEach(function (slide, i) {
        slide.classList.toggle('is-active', i === index);
      });
      dots.forEach(function (dot, i) {
        dot.classList.toggle('is-active', i === index);
      });
    }

    dots.forEach(function (dot) {
      dot.addEventListener('click', function () {
        showSlide(Number(dot.getAttribute('data-slide') || 0));
      });
    });

    if (slides.length > 1) {
      setInterval(function () {
        showSlide(index + 1);
      }, 5200);
    }
  }

  function normalize(value) {
    return String(value || '').toLowerCase().trim();
  }

  function cardText(card) {
    return [
      card.getAttribute('data-title'),
      card.getAttribute('data-genre'),
      card.getAttribute('data-region'),
      card.getAttribute('data-type'),
      card.textContent
    ].map(normalize).join(' ');
  }

  function setupFilter(root) {
    var grid = root.querySelector('[data-filter-grid]');
    if (!grid) {
      return;
    }
    var cards = Array.prototype.slice.call(grid.querySelectorAll('.movie-card, .mini-card'));
    var input = root.querySelector('[data-search-input]');
    var chips = Array.prototype.slice.call(root.querySelectorAll('[data-filter]'));
    var currentFilter = 'all';
    var params = new URLSearchParams(window.location.search);
    var query = params.get('q') || '';

    if (input && query) {
      input.value = query;
    }

    function matchesFilter(card, filter) {
      if (filter === 'all') {
        return true;
      }
      var values = [
        card.getAttribute('data-title'),
        card.getAttribute('data-genre'),
        card.getAttribute('data-region'),
        card.getAttribute('data-type'),
        card.textContent
      ].map(normalize).join(' ');
      return values.indexOf(normalize(filter)) !== -1;
    }

    function apply() {
      var term = input ? normalize(input.value) : '';
      cards.forEach(function (card) {
        var visible = (!term || cardText(card).indexOf(term) !== -1) && matchesFilter(card, currentFilter);
        card.classList.toggle('is-hidden', !visible);
      });
    }

    chips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        currentFilter = chip.getAttribute('data-filter') || 'all';
        chips.forEach(function (item) {
          item.classList.toggle('active', item === chip);
        });
        apply();
      });
    });

    if (input) {
      input.addEventListener('input', apply);
    }

    apply();
  }

  document.querySelectorAll('[data-filter-root]').forEach(function (root) {
    setupFilter(root.parentElement || document);
  });
})();
