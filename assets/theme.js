/* PRÁTIKO — tema base. JavaScript mínimo: variantes, carrinho (Ajax API), galeria. */
(function () {
  'use strict';

  var config = window.PRATIKO || {};
  var routes = config.routes || {};
  var strings = config.strings || {};

  function $(selector, context) {
    return (context || document).querySelector(selector);
  }

  function $$(selector, context) {
    return Array.prototype.slice.call((context || document).querySelectorAll(selector));
  }

  var toastTimer;
  function showToast(message, options) {
    var toast = $('[data-toast]');
    if (!toast) return;
    options = options || {};
    toast.textContent = '';
    var text = document.createElement('span');
    text.textContent = message;
    toast.appendChild(text);

    if (options.href) {
      var link = document.createElement('a');
      link.className = 'toast__link';
      link.href = options.href;
      link.textContent = options.linkText || 'Ver carrinho';
      toast.appendChild(link);
    }

    toast.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toast.classList.remove('is-visible');
    }, 5000);
  }

  function updateCartCount(count) {
    if (typeof count !== 'number') return;
    $$('[data-cart-count]').forEach(function (el) {
      el.textContent = count;
      el.classList.toggle('is-empty', count === 0);
    });
  }

  function getCart() {
    return fetch(routes.cart, { headers: { Accept: 'application/json' } }).then(function (response) {
      if (!response.ok) throw new Error(strings.error);
      return response.json();
    });
  }

  function addToCart(body) {
    return fetch(routes.cart_add, {
      method: 'POST',
      headers: { Accept: 'application/json' },
      body: body
    }).then(function (response) {
      return response.json().then(function (data) {
        if (!response.ok || data.status) {
          throw new Error(data.description || data.message || strings.error);
        }
        return data;
      });
    });
  }

  /* ---------- Carrinho: adicionar ---------- */
  function setButtonLoading(button, isLoading) {
    if (!button) return;
    var label = button.querySelector('[data-add-to-cart-text]') || button;
    if (isLoading) {
      button.dataset.originalLabel = label.textContent.trim();
      button.disabled = true;
      button.classList.add('is-loading');
      label.textContent = strings.adding || 'A adicionar…';
    } else {
      button.disabled = false;
      button.classList.remove('is-loading');
      if (button.dataset.originalLabel) {
        label.textContent = button.dataset.originalLabel;
        delete button.dataset.originalLabel;
      }
    }
  }

  function handleProductFormSubmit(event) {
    var form = event.target;
    if (!form.matches('[data-product-form]')) return;
    event.preventDefault();
    var button = $('[data-add-to-cart]', form);
    setButtonLoading(button, true);

    addToCart(new FormData(form))
      .then(function () {
        return getCart();
      })
      .then(function (cart) {
        updateCartCount(cart.item_count);
        showToast(strings.added || 'Produto adicionado', {
          href: routes.cart_url,
          linkText: strings.view_cart
        });
        setButtonLoading(button, false);
      })
      .catch(function (error) {
        showToast(error.message || strings.error || 'Ocorreu um erro');
        setButtonLoading(button, false);
      });
  }

  function handleQuickAddSubmit(event) {
    var form = event.target;
    if (!form.matches('[data-quick-add]')) return;
    event.preventDefault();
    var button = $('[data-quick-add-button]', form);
    setButtonLoading(button, true);

    addToCart(new FormData(form))
      .then(function () {
        return getCart();
      })
      .then(function (cart) {
        updateCartCount(cart.item_count);
        showToast(strings.added || 'Produto adicionado', {
          href: routes.cart_url,
          linkText: strings.view_cart
        });
        setButtonLoading(button, false);
      })
      .catch(function (error) {
        showToast(error.message || strings.error || 'Ocorreu um erro');
        setButtonLoading(button, false);
      });
  }

  /* ---------- Cantidades ---------- */
  function clampQuantity(input) {
    var min = parseInt(input.getAttribute('min'), 10) || 1;
    var value = parseInt(input.value, 10);
    if (isNaN(value) || value < min) value = min;
    input.value = value;
    return value;
  }

  function handleQuantityClick(event) {
    var button = event.target.closest('[data-qty-plus], [data-qty-minus]');
    if (!button) return;
    var wrapper = button.closest('.quantity');
    if (!wrapper) return;
    var input = $('[data-qty-input]', wrapper);
    if (!input) return;
    var value = clampQuantity(input);
    value += button.hasAttribute('data-qty-plus') ? 1 : -1;
    var min = parseInt(input.getAttribute('min'), 10) || 1;
    var max = parseInt(input.getAttribute('max'), 10);
    if (value < min) value = min;
    if (!isNaN(max) && value > max) value = max;
    input.value = value;
    input.dispatchEvent(new Event('change', { bubbles: true }));
  }

  /* ---------- Carrinho: atualizar linhas ---------- */
  function replaceCartSection(html) {
    var current = $('.js-cart-root');
    if (!current || !html) return;
    var parsed = new DOMParser().parseFromString(html, 'text/html');
    var fresh = $('.js-cart-root', parsed);
    if (!fresh) return;
    current.replaceWith(fresh);
  }

  function updateCartLine(line, quantity) {
    var root = $('.js-cart-root');
    if (!root) return;
    root.classList.add('is-loading');

    fetch(routes.cart_change, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        line: line,
        quantity: quantity,
        sections: 'main-cart',
        sections_url: window.location.pathname
      })
    })
      .then(function (response) {
        return response.json().then(function (data) {
          if (!response.ok || data.errors) {
            var message = Array.isArray(data.errors) ? data.errors[0] : data.errors;
            throw new Error(message || strings.error);
          }
          return data;
        });
      })
      .then(function (data) {
        if (data.sections && data.sections['main-cart']) {
          replaceCartSection(data.sections['main-cart']);
        }
        updateCartCount(data.item_count);
      })
      .catch(function (error) {
        showToast(error.message || strings.error || 'Ocorreu um erro');
      })
      .finally(function () {
        var freshRoot = $('.js-cart-root');
        if (freshRoot) freshRoot.classList.remove('is-loading');
      });
  }

  function handleCartInteraction(event) {
    var root = $('.js-cart-root');
    if (!root || !root.contains(event.target)) return;

    var removeButton = event.target.closest('[data-cart-remove]');
    if (removeButton) {
      var lineToRemove = parseInt(removeButton.getAttribute('data-line'), 10);
      if (lineToRemove) updateCartLine(lineToRemove, 0);
      return;
    }

    var input = event.target.closest('[data-cart-qty]');
    if (input && event.type === 'change') {
      updateCartLine(parseInt(input.getAttribute('data-line'), 10), clampQuantity(input));
    }
  }

  /* ---------- Página de produto ---------- */
  function formatOptionValue(value) {
    return (value || '').toString().trim();
  }

  function findVariant(variants, options) {
    var wanted = options.map(formatOptionValue);
    return variants.find(function (variant) {
      var values = variant.options.map(formatOptionValue);
      return values.length === wanted.length && values.every(function (value, index) {
        return value === wanted[index];
      });
    });
  }

  function updatePrice(wrapper, variant) {
    if (!wrapper) return;
    var container = wrapper.querySelector('.price') || wrapper;
    container.textContent = '';

    var current = document.createElement('span');
    current.className = 'price__current';
    current.textContent = variant.price_formatted;
    container.appendChild(current);

    if (variant.compare_at_price > variant.price) {
      var compare = document.createElement('s');
      compare.className = 'price__compare';
      compare.textContent = variant.compare_at_formatted;
      container.appendChild(compare);
      container.classList.add('price--on-sale');
    } else {
      container.classList.remove('price--on-sale');
    }
  }

  function initProductSection(section) {
    var form = $('[data-product-form]', section);
    var dataEl = $('[data-product-variants]', section);
    if (!form || !dataEl) return;

    var variants;
    try {
      variants = JSON.parse(dataEl.textContent);
    } catch (error) {
      return;
    }

    var idInput = $('[data-variant-id]', form);
    var priceContainer = $('[data-product-price]', section);
    var stockEl = $('[data-product-stock]', section);
    var addButton = $('[data-add-to-cart]', form);
    var addButtonLabel = addButton ? $('[data-add-to-cart-text]', addButton) : null;
    var mainImage = $('[data-gallery-main-image]', section);
    var gallery = $('[data-gallery]', section);

    function selectedOptions() {
      var groups = $$('[data-option-position]', section);
      var positions = [];
      groups.forEach(function (input) {
        if (positions.indexOf(input.getAttribute('data-option-position')) === -1) {
          positions.push(input.getAttribute('data-option-position'));
        }
      });

      return positions
        .sort(function (a, b) {
          return parseInt(a, 10) - parseInt(b, 10);
        })
        .map(function (position) {
          var checked = $('[data-option-position="' + position + '"]:checked', section);
          return checked ? checked.value : '';
        });
    }

    function renderVariant(variant) {
      if (!variant) return;
      if (idInput) idInput.value = variant.id;

      updatePrice(priceContainer, variant);

      selectedOptions().forEach(function (value, index) {
        var label = $('[data-selected-option="' + (index + 1) + '"]', section);
        if (label) label.textContent = value;
      });

      if (stockEl) {
        stockEl.textContent = variant.available
          ? stockEl.getAttribute('data-in-stock') || 'Disponível'
          : stockEl.getAttribute('data-sold-out') || 'Esgotado';
        stockEl.classList.toggle('is-sold-out', !variant.available);
      }

      if (addButton) {
        addButton.disabled = !variant.available;
        addButton.classList.toggle('is-disabled', !variant.available);
      }
      if (addButtonLabel) {
        addButtonLabel.textContent = variant.available
          ? addButtonLabel.getAttribute('data-add-label')
          : addButtonLabel.getAttribute('data-sold-label');
      }

      if (variant.featured_image && mainImage) {
        mainImage.removeAttribute('srcset');
        mainImage.src = variant.featured_image;
        $$('[data-thumb]', section).forEach(function (thumb) {
          thumb.classList.toggle('is-active', thumb.getAttribute('data-media-src') === variant.featured_image);
        });
      }

      var url = new URL(window.location.href);
      url.searchParams.set('variant', variant.id);
      window.history.replaceState({}, '', url.toString());
    }

    function onOptionChange() {
      var variant = findVariant(variants, selectedOptions());
      if (variant) renderVariant(variant);
    }

    $$('[data-option-input]', section).forEach(function (input) {
      input.addEventListener('change', onOptionChange);
    });

    if (gallery) {
      gallery.addEventListener('click', function (event) {
        var thumb = event.target.closest('[data-thumb]');
        if (!thumb || !mainImage) return;
        var src = thumb.getAttribute('data-media-src');
        if (!src) return;
        mainImage.removeAttribute('srcset');
        mainImage.src = src;
        var alt = thumb.getAttribute('data-media-alt');
        if (alt) mainImage.alt = alt;
        $$('[data-thumb]', gallery).forEach(function (item) {
          item.classList.toggle('is-active', item === thumb);
        });
      });
    }
  }

  /* ---------- Ordenação da coleção ---------- */
  function handleSortChange(event) {
    var select = event.target.closest('[data-sort-select]');
    if (!select) return;
    var form = select.form;
    if (form) form.submit();
  }

  /* ---------- Arranque ---------- */
  document.addEventListener('submit', function (event) {
    handleProductFormSubmit(event);
    handleQuickAddSubmit(event);
  });
  document.addEventListener('click', handleQuantityClick);
  document.addEventListener('change', handleCartInteraction);
  document.addEventListener('click', handleCartInteraction);
  document.addEventListener('change', handleSortChange);

  function init() {
    $$('[data-product-section]').forEach(initProductSection);

    getCart()
      .then(function (cart) {
        updateCartCount(cart.item_count);
      })
      .catch(function () {
        /* sem problemas: o contador mantém o valor renderizado */
      });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
