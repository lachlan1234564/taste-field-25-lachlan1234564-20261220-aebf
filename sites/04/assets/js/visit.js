(() => {
  const checklist = document.querySelector('#packing-list');
  const boxes = [...checklist.querySelectorAll('input')];
  const reset = document.querySelector('#reset-list');
  const count = document.querySelector('#count');
  function showProgress() {
    const done = boxes.filter(box => box.checked).length;
    count.textContent = done + ' of ' + boxes.length + ' ticked';
    reset.disabled = done === 0;
  }
  document.querySelector('.packing-status').hidden = false;
  checklist.addEventListener('change', showProgress);
  reset.addEventListener('click', () => {
    boxes.forEach(box => { box.checked = false; });
    showProgress();
    boxes[0].focus();
  });
  window.addEventListener('pageshow', showProgress);
  showProgress();
})();
