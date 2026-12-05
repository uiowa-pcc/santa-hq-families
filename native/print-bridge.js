document.addEventListener('click', async event => {
  const button = event.target.closest('#printBtn');
  const printer = window.Capacitor?.Plugins?.SantaPrint;
  if (!button || !printer || button.disabled) return;

  event.preventDefault();
  event.stopImmediatePropagation();
  const status = document.getElementById('nativePrintStatus');
  status.textContent = '';
  button.disabled = true;
  try {
    await printer.printPage();
  } catch {
    status.textContent = 'Printing is unavailable right now. Please try again.';
  } finally {
    button.disabled = false;
  }
}, true);
