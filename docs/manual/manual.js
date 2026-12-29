(() => {
  'use strict';
  document.documentElement.classList.add('js');
  const search = document.querySelector('#manual-search');
  const links = [...document.querySelectorAll('#manual-navigation li')];
  const status = document.querySelector('#search-status');
  document.querySelector('.search-control').hidden = false;
  search.addEventListener('input', () => {
    const query = search.value.trim().toLocaleLowerCase('th');
    let count = 0;
    for (const item of links) {
      item.hidden = !item.textContent.toLocaleLowerCase('th').includes(query);
      if (!item.hidden) count++;
    }
    status.textContent = query ? (count ? `พบ ${count} หัวข้อในสารบัญ` : 'ไม่พบหัวข้อ ลองใช้คำค้นอื่น') : '';
  });
  const printButton = document.querySelector('#print-manual');
  printButton.hidden = false;
  printButton.addEventListener('click', () => window.print());
  let toastTimer;
  document.addEventListener('click', async event => {
    const button = event.target.closest('.copy-button');
    if (!button) return;
    const code = button.closest('.example').querySelector('code');
    const toast = document.querySelector('#copy-status');
    clearTimeout(toastTimer);
    try {
      await navigator.clipboard.writeText(code.textContent);
      toast.textContent = 'คัดลอกตัวอย่างแล้ว';
    } catch {
      const selection = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(code);
      selection.removeAllRanges();
      selection.addRange(range);
      toast.textContent = 'เลือกข้อความแล้ว กด Ctrl+C หรือ ⌘C เพื่อคัดลอก';
    }
    toastTimer = setTimeout(() => { toast.textContent = ''; }, 5000);
  });
})();
