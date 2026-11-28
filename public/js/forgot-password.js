const cooldownStorageKey = 'password-reset-cooldown-until';
const forgotForm = $('#forgot-password-form');
const forgotSubmit = forgotForm.querySelector('button[type="submit"]');
const forgotSubmitLabel = forgotSubmit.textContent;
let cooldownTimer;

function showCooldown(cooldownEndsAt) {
  clearInterval(cooldownTimer);

  const updateCountdown = () => {
    const remainingSeconds = Math.ceil((cooldownEndsAt - Date.now()) / 1000);
    if (remainingSeconds <= 0) {
      clearInterval(cooldownTimer);
      localStorage.removeItem(cooldownStorageKey);
      forgotSubmit.textContent = forgotSubmitLabel;
      forgotSubmit.disabled = false;
      return;
    }

    const minutes = Math.floor(remainingSeconds / 60);
    const seconds = String(remainingSeconds % 60).padStart(2, '0');
    forgotSubmit.textContent = `${forgotSubmitLabel} (${minutes}:${seconds})`;
    forgotSubmit.disabled = true;
  };

  updateCountdown();
  cooldownTimer = setInterval(updateCountdown, 1000);
}

const savedCooldown = Number(localStorage.getItem(cooldownStorageKey));
if (savedCooldown > Date.now()) {
  showCooldown(savedCooldown);
}

forgotForm.onsubmit = async (event) => {
  event.preventDefault();
  $('#forgot-status').textContent = '';
  $('#forgot-error').textContent = '';
  const cooldownEndsAt = Date.now() + 2 * 60_000;
  localStorage.setItem(cooldownStorageKey, String(cooldownEndsAt));
  showCooldown(cooldownEndsAt);

  try {
    const result = await api('/password/forgot', {
      method: 'POST',
      body: { email: $('#forgot-email').value },
    });
    $('#forgot-status').textContent = result.message;
  } catch (error) {
    $('#forgot-error').textContent = error.message;
  }
};
