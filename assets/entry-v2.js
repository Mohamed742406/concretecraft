/* ConcreteCraft — entry screens, layout v2 "سطور مضغوطة"
   Adds a save row at the end of the form so the save button is reachable after filling
   the whole page. It reuses the sample strip's own button (#sr-save), so behaviour,
   validation and storage are exactly the same as the strip's button. UI only. */
(function () {
  function build() {
    var main = document.querySelector('main');
    var src = document.getElementById('sr-save');
    if (!main || !src || document.querySelector('.ev2-save')) return;

    var row = document.createElement('div');
    row.className = 'ev2-save no-print';

    var code = document.createElement('span');
    code.className = 'ev2-code';
    var codeSrc = document.getElementById('sr-code');
    code.textContent = codeSrc ? (codeSrc.textContent || '').trim() : '';
    if (codeSrc && window.MutationObserver) {
      new MutationObserver(function () {
        code.textContent = (codeSrc.textContent || '').trim();
      }).observe(codeSrc, { childList: true, characterData: true, subtree: true });
    }

    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = src.className;
    btn.textContent = (src.textContent || 'حفظ في السجل').trim();
    btn.addEventListener('click', function () { src.click(); });

    row.appendChild(code);
    row.appendChild(btn);

    var tail = main.querySelector('.text-center.pt-6');
    if (tail && tail.parentNode) tail.parentNode.insertBefore(row, tail);
    else main.appendChild(row);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build);
  else build();
})();
