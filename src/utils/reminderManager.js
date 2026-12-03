/**
 * Client-side reminder persistence, browser desktop notifications,
 * Web Audio API chime playback, audio unlock listener, and countdown helpers.
 *
 * @author Deepanwitha
 */

const REMINDERS_STORAGE_KEY = 'fundoo_reminders';
const DISMISSED_STORAGE_KEY = 'fundoo_reminders_dismissed';

let sharedAudioContext = null;

export const initializeAudioContext = () => {
  if (typeof window === 'undefined') return null;

  try {
    if (!sharedAudioContext) {
      const AudioCtxConstructor = window.AudioContext || window.webkitAudioContext;
      if (AudioCtxConstructor) {
        sharedAudioContext = new AudioCtxConstructor();
      }
    }
    if (sharedAudioContext && sharedAudioContext.state === 'suspended') {
      sharedAudioContext.resume().catch(() => {});
    }
  } catch {
    // Ignore browser audio initialization restrictions until next user gesture.
  }

  return sharedAudioContext;
};

// Automatically unlock browser audio policy on the first user interaction.
if (typeof window !== 'undefined') {
  const unlockAudioPolicy = () => {
    initializeAudioContext();
  };
  ['click', 'touchstart', 'keydown'].forEach((eventName) => {
    window.addEventListener(eventName, unlockAudioPolicy, { capture: true, passive: true });
  });
}

export const formatLocalDateTimeValue = (dateObj) => {
  const padTwoDigits = (value) => String(value).padStart(2, '0');
  return `${dateObj.getFullYear()}-${padTwoDigits(dateObj.getMonth() + 1)}-${padTwoDigits(
    dateObj.getDate()
  )}T${padTwoDigits(dateObj.getHours())}:${padTwoDigits(dateObj.getMinutes())}:${padTwoDigits(
    dateObj.getSeconds()
  )}`;
};

export const loadScheduledReminders = () => {
  try {
    const serialized = localStorage.getItem(REMINDERS_STORAGE_KEY);
    return serialized ? JSON.parse(serialized) : {};
  } catch {
    return {};
  }
};

export const loadDismissedReminderMap = () => {
  try {
    const serialized = localStorage.getItem(DISMISSED_STORAGE_KEY);
    return serialized ? JSON.parse(serialized) : {};
  } catch {
    return {};
  }
};

export const saveScheduledReminder = (noteId, reminderTime, noteTitle) => {
  initializeAudioContext();
  const scheduledReminders = loadScheduledReminders();
  scheduledReminders[noteId] = {
    noteId,
    reminderTime,
    noteTitle: noteTitle || 'Untitled Note',
    createdAt: new Date().toISOString(),
  };
  localStorage.setItem(REMINDERS_STORAGE_KEY, JSON.stringify(scheduledReminders));

  const dismissedMap = loadDismissedReminderMap();
  delete dismissedMap[noteId];
  localStorage.setItem(DISMISSED_STORAGE_KEY, JSON.stringify(dismissedMap));

  requestDesktopNotificationPermission();
};

export const deleteScheduledReminder = (noteId) => {
  const scheduledReminders = loadScheduledReminders();
  delete scheduledReminders[noteId];
  localStorage.setItem(REMINDERS_STORAGE_KEY, JSON.stringify(scheduledReminders));

  const dismissedMap = loadDismissedReminderMap();
  delete dismissedMap[noteId];
  localStorage.setItem(DISMISSED_STORAGE_KEY, JSON.stringify(dismissedMap));
};

export const markReminderDismissed = (noteId) => {
  const dismissedMap = loadDismissedReminderMap();
  dismissedMap[noteId] = true;
  localStorage.setItem(DISMISSED_STORAGE_KEY, JSON.stringify(dismissedMap));
};

export const requestDesktopNotificationPermission = async () => {
  if (typeof window !== 'undefined' && 'Notification' in window) {
    if (Notification.permission === 'default') {
      try {
        return await Notification.requestPermission();
      } catch (permissionError) {
        console.error('Error requesting notification permission', permissionError);
      }
    }
    return Notification.permission;
  }
  return 'unsupported';
};

export const showDesktopNotification = (notificationTitle, notificationBody) => {
  if (
    typeof window !== 'undefined' &&
    'Notification' in window &&
    Notification.permission === 'granted'
  ) {
    try {
      new Notification(notificationTitle, {
        body: notificationBody,
        icon: '/favicon.svg',
        requireInteraction: true,
      });
    } catch (notificationError) {
      console.error('Desktop notification failed', notificationError);
    }
  }
};

export const playAlertChime = () => {
  const audioCtx = initializeAudioContext();
  if (!audioCtx) return;

  try {
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }

    const triggerTone = (frequencyHz, startOffset, durationSec, waveform = 'sine') => {
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();

      oscillator.type = waveform;
      oscillator.frequency.setValueAtTime(frequencyHz, startOffset);

      gainNode.gain.setValueAtTime(0.3, startOffset);
      gainNode.gain.exponentialRampToValueAtTime(0.001, startOffset + durationSec);

      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);

      oscillator.start(startOffset);
      oscillator.stop(startOffset + durationSec);
    };

    const currentTime = audioCtx.currentTime;
    // Play a major triad chime: C5, E5, G5.
    triggerTone(523.25, currentTime, 0.25, 'triangle');
    triggerTone(659.25, currentTime + 0.12, 0.25, 'sine');
    triggerTone(783.99, currentTime + 0.24, 0.5, 'sine');
  } catch (audioError) {
    console.warn('Audio playback error', audioError);
  }
};

/**
 * Computes human-readable countdown status for a scheduled reminder timestamp.
 *
 * @param {string} reminderTime ISO local datetime string
 * @returns {{ isDue: boolean, text: string }} countdown badge display metadata
 */
export const computeCountdownState = (reminderTime) => {
  const targetMillis = new Date(reminderTime).getTime();
  const remainingSeconds = Math.floor((targetMillis - Date.now()) / 1000);

  if (remainingSeconds <= 0) {
    return { isDue: true, text: 'DUE NOW' };
  }
  if (remainingSeconds < 60) {
    return { isDue: false, text: `in ${remainingSeconds}s` };
  }
  if (remainingSeconds < 3600) {
    const minutes = Math.floor(remainingSeconds / 60);
    const seconds = remainingSeconds % 60;
    return { isDue: false, text: `in ${minutes}m ${seconds}s` };
  }

  return {
    isDue: false,
    text: new Date(reminderTime).toLocaleString([], {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }),
  };
};
