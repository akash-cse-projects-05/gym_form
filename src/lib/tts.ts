'use client';

/**
 * Uses the browser's SpeechSynthesis API to speak a message.
 * @param message The text to be spoken.
 */
export function speak(message: string): void {
  if (typeof window === 'undefined' || !window.speechSynthesis) {
    console.warn('Text-to-Speech is not supported in this browser.');
    return;
  }

  // Cancel any ongoing speech to prevent overlap
  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(message);
  
  // Optional: Configure voice, rate, pitch
  // const voices = window.speechSynthesis.getVoices();
  // utterance.voice = voices[0]; // Find a preferred voice
  utterance.rate = 1.0; // Speed
  utterance.pitch = 1.0; // Pitch

  window.speechSynthesis.speak(utterance);
}
