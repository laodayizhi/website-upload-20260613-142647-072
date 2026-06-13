(function () {
  function ready(callback) {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", callback);
      return;
    }
    callback();
  }

  ready(function () {
    document.querySelectorAll("img").forEach(function (image) {
      image.addEventListener("error", function () {
        image.classList.add("image-hidden");
      }, { once: true });
    });

    var menuButton = document.querySelector("[data-menu-toggle]");
    var mobileNav = document.querySelector("[data-mobile-nav]");
    if (menuButton && mobileNav) {
      menuButton.addEventListener("click", function () {
        var open = mobileNav.classList.toggle("is-open");
        menuButton.setAttribute("aria-expanded", open ? "true" : "false");
      });
    }

    var slides = Array.prototype.slice.call(document.querySelectorAll("[data-hero-slide]"));
    var dots = Array.prototype.slice.call(document.querySelectorAll("[data-hero-dot]"));
    var active = 0;
    var timer = null;

    function showSlide(index) {
      if (!slides.length) {
        return;
      }
      active = (index + slides.length) % slides.length;
      slides.forEach(function (slide, slideIndex) {
        slide.classList.toggle("is-active", slideIndex === active);
      });
      dots.forEach(function (dot, dotIndex) {
        dot.classList.toggle("is-active", dotIndex === active);
      });
    }

    function startHero() {
      if (slides.length < 2) {
        return;
      }
      timer = window.setInterval(function () {
        showSlide(active + 1);
      }, 5200);
    }

    function resetHero() {
      if (timer) {
        window.clearInterval(timer);
      }
      startHero();
    }

    dots.forEach(function (dot, index) {
      dot.addEventListener("click", function () {
        showSlide(index);
        resetHero();
      });
    });

    showSlide(0);
    startHero();

    var searchInput = document.querySelector("[data-search-input]");
    var searchCards = Array.prototype.slice.call(document.querySelectorAll("[data-search-card]"));
    var searchStatus = document.querySelector("[data-search-status]");
    var categoryButtons = Array.prototype.slice.call(document.querySelectorAll("[data-search-category]"));
    var activeCategory = "";

    function normalize(value) {
      return String(value || "").trim().toLowerCase();
    }

    function filterSearch() {
      if (!searchCards.length) {
        return;
      }
      var keyword = normalize(searchInput ? searchInput.value : "");
      var visible = 0;
      searchCards.forEach(function (card) {
        var haystack = normalize(card.getAttribute("data-title") + " " + card.getAttribute("data-tags") + " " + card.getAttribute("data-desc") + " " + card.getAttribute("data-region") + " " + card.getAttribute("data-year"));
        var category = card.getAttribute("data-category") || "";
        var matchedKeyword = !keyword || haystack.indexOf(keyword) !== -1;
        var matchedCategory = !activeCategory || category === activeCategory;
        var keep = matchedKeyword && matchedCategory;
        card.classList.toggle("hidden-card", !keep);
        if (keep) {
          visible += 1;
        }
      });
      if (searchStatus) {
        searchStatus.textContent = keyword || activeCategory ? "已筛选出相关影片" : "输入片名、地区、年份、类型或标签进行筛选";
      }
    }

    if (searchInput && searchCards.length) {
      var params = new URLSearchParams(window.location.search);
      var keyword = params.get("q");
      if (keyword) {
        searchInput.value = keyword;
      }
      searchInput.addEventListener("input", filterSearch);
      filterSearch();
    }

    categoryButtons.forEach(function (button) {
      button.addEventListener("click", function () {
        activeCategory = button.getAttribute("data-search-category") || "";
        categoryButtons.forEach(function (item) {
          item.classList.toggle("is-active", item === button);
        });
        filterSearch();
      });
    });
  });
})();
