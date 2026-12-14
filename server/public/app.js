/* Minimal front-end logic for the demo booking form. */
(function () {
  const form = document.getElementById('booking-form');
  const status = document.getElementById('status');
  const providerSelect = document.getElementById('provider');

  // Populate providers from the API so the UI and API stay in sync.
  fetch('/api/providers')
    .then((r) => r.json())
    .then((data) => {
      for (const p of data.providers) {
        const opt = document.createElement('option');
        opt.value = p;
        opt.textContent = p;
        providerSelect.appendChild(opt);
      }
    })
    .catch(() => {
      /* provider load failure is surfaced by tests via empty select */
    });

  function setStatus(message, type) {
    status.textContent = message;
    status.className = 'status ' + (type || '');
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    setStatus('', '');

    const payload = {
      patient_name: form.patient_name.value.trim(),
      provider: form.provider.value,
      date: form.date.value,
      time: form.time.value,
      reason: form.reason.value.trim(),
    };

    // Client-side required-field check mirrors the server contract.
    const missing = ['patient_name', 'provider', 'date', 'time'].filter(
      (f) => !payload[f]
    );
    if (missing.length) {
      setStatus('Please complete all required fields before booking.', 'error');
      return;
    }

    try {
      const res = await fetch('/api/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (res.status === 201) {
        const appt = await res.json();
        setStatus(
          `Appointment confirmed for ${appt.patient_name} with ${appt.provider} on ${appt.date} at ${appt.time}. Confirmation #${appt.id}.`,
          'success'
        );
        form.reset();
      } else {
        const body = await res.json().catch(() => ({}));
        const detail = (body.errors && body.errors.join(', ')) || 'Please try again.';
        setStatus(`We could not book that appointment: ${detail}`, 'error');
      }
    } catch (err) {
      setStatus('Something went wrong reaching the scheduling service.', 'error');
    }
  });
})();
