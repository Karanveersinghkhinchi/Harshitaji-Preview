(function () {
  'use strict';

  const cfg = window.HN_FEATURES || {};
  if (!cfg.ENABLE_HN_WATERMARK) {
    return;
  }

  // Seamless brick-staggered diagonal "HN WEDDING" SVG tile tuned for visibility on both
  // warm cream paper and deep emerald/navy/burgundy backgrounds without disturbing content.
  const TILE_SVG =
    '<svg xmlns="http://www.w3.org/2000/svg" width="320" height="220" viewBox="0 0 320 220">' +
    '  <g fill="#b88844" fill-opacity="0.185" stroke="#fff8ed" stroke-opacity="0.09" stroke-width="0.45"' +
    '     font-family="Jost, Cormorant Garamond, Georgia, sans-serif" font-size="14" font-weight="500" letter-spacing="3.2"' +
    '     text-anchor="middle" dominant-baseline="central">' +
    '    <text transform="translate(160 110) rotate(-28)">HN WEDDING</text>' +
    '    <text transform="translate(0 0) rotate(-28)">HN WEDDING</text>' +
    '    <text transform="translate(320 0) rotate(-28)">HN WEDDING</text>' +
    '    <text transform="translate(0 220) rotate(-28)">HN WEDDING</text>' +
    '    <text transform="translate(320 220) rotate(-28)">HN WEDDING</text>' +
    '  </g>' +
    '</svg>';

  const TILE_URL = 'url("data:image/svg+xml,' + encodeURIComponent(TILE_SVG) + '")';

  function promotePopover(layer) {
    if (typeof layer.showPopover !== 'function') return;
    try {
      if (layer.matches(':popover-open')) {
        layer.hidePopover();
      }
      layer.showPopover();
    } catch (_) {
      /* Ignore if browser blocks popover promotion during teardown. */
    }
  }

  function syncDialogFallback(layer) {
    const hasPopover = typeof layer.showPopover === 'function';
    document.querySelectorAll('dialog').forEach(function (dlg) {
      let fallback = dlg.querySelector('.hn-watermark-dialog-layer');
      if (hasPopover) {
        if (fallback) fallback.remove();
        return;
      }
      if (dlg.hasAttribute('open')) {
        if (!fallback) {
          fallback = document.createElement('div');
          fallback.className = 'hn-watermark-dialog-layer';
          fallback.setAttribute('aria-hidden', 'true');
          fallback.style.backgroundImage = TILE_URL;
          dlg.appendChild(fallback);
        }
      } else if (fallback) {
        fallback.remove();
      }
    });
  }

  function mountWatermark() {
    if (document.getElementById('hn-watermark-layer')) return;

    const layer = document.createElement('div');
    layer.id = 'hn-watermark-layer';
    layer.setAttribute('aria-hidden', 'true');
    layer.style.backgroundImage = TILE_URL;

    if (typeof layer.showPopover === 'function') {
      layer.setAttribute('popover', 'manual');
    }

    document.body.appendChild(layer);
    promotePopover(layer);

    // Keep watermark above native <dialog>.showModal() top-layer modals.
    const observer = new MutationObserver(function (mutations) {
      let dialogChanged = false;
      for (let i = 0; i < mutations.length; i++) {
        const m = mutations[i];
        if (m.type === 'attributes' && m.target.nodeName === 'DIALOG') {
          dialogChanged = true;
          break;
        }
        if (m.type === 'childList') {
          for (let j = 0; j < m.addedNodes.length; j++) {
            const node = m.addedNodes[j];
            if (node.nodeType === 1 && (node.nodeName === 'DIALOG' || node.querySelector?.('dialog'))) {
              dialogChanged = true;
              break;
            }
          }
        }
        if (dialogChanged) break;
      }

      if (dialogChanged) {
        if (typeof layer.showPopover === 'function') {
          promotePopover(layer);
        } else {
          syncDialogFallback(layer);
        }
      }
    });

    observer.observe(document.body, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ['open'],
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountWatermark, { once: true });
  } else {
    mountWatermark();
  }
})();
