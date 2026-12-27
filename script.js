
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

// Supabase connection
const SUPABASE_URL = 'https://vlfwttalkpguqepnfmbh.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_NSANv2KZWP7GUsiQwD1TXw_H-z4Ypwt';

const supabase = createClient(
  SUPABASE_URL,
  SUPABASE_PUBLISHABLE_KEY
);

const form = document.getElementById('availabilityForm');
const button = document.getElementById('submitButton');
const message = document.getElementById('message');

function showMessage(text, type = '') {
  message.textContent = text;
  message.className = `message ${type}`.trim();
}

function normalizePhone(value) {
  const trimmed = value.trim();
  const hasPlus = trimmed.startsWith('+');
  const digits = trimmed.replace(/\D/g, '');
  return hasPlus ? `+${digits}` : digits;
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();

  const fullName = document.getElementById('fullName').value.trim();
  const phoneNumber = normalizePhone(
    document.getElementById('phoneNumber').value
  );
  const availability = new FormData(form).get('availability');

  if (!fullName || phoneNumber.length < 7 || !availability) {
    showMessage('Please complete all fields.', 'error');
    return;
  }

  if (
    SUPABASE_URL.includes('PASTE_YOUR') ||
    SUPABASE_PUBLISHABLE_KEY.includes('PASTE_YOUR')
  ) {
    showMessage('Supabase connection is not configured.', 'error');
    return;
  }

  button.disabled = true;
  button.textContent = 'Submitting...';
  showMessage('');

  try {
    const { error } = await supabase
      .from('volunteer_responses')
      .insert({
        full_name: fullName,
        phone_number: phoneNumber,
        availability: availability
      });

    if (error) {
      if (error.code === '23505') {
        showMessage(
          'A response already exists for this phone number. Please contact the organizer.',
          'error'
        );
      } else {
        console.error(error);
        showMessage('Unable to save your response. Please try again.', 'error');
      }
      return;
    }

    showMessage(
      'Thank you! Your availability response has been recorded.',
      'success'
    );

    form.reset();

  } catch (error) {
    console.error(error);
    showMessage('Connection problem. Please try again.', 'error');

  } finally {
    button.disabled = false;
    button.textContent = 'Submit response';
  }
});
