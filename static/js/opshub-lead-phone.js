(function () {
  'use strict';

  const message = 'Inserisci un numero di telefono valido da 6 a 15 cifre, incluso il prefisso.';

  function read(input) {
    const number = input.value.trim();
    const valid = input.value.length <= 32 && /^\+?[0-9]{6,15}$/.test(number.replace(/[ ().-]/g, ''));
    input.setCustomValidity(valid ? '' : message);
    if (!valid) {
      input.reportValidity();
      return '';
    }
    return number;
  }

  const phone = document.getElementById('leadPhone');
  if (phone) {
    phone.addEventListener('input', () => phone.setCustomValidity(''));
    phone.addEventListener('invalid', () => phone.setCustomValidity(message));
  }
  window.OpsHubLeadPhone = { read };
})();
