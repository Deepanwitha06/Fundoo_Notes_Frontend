/**
 * Client-side reminder persistence, browser desktop notifications,
 * and Web Audio API alert chime utilities.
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
