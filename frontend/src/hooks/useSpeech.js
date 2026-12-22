// Hook that reads text aloud with the browser's built-in voice and reports when it is speaking.
// React imports
import { useCallback, useEffect, useRef, useState } from "react";

const START_TIMEOUT_MS = 1500;
const FAKE_MS_PER_CHAR = 65;
const FEMALE = /female|zira|samantha|victoria|karen|susan|hazel|libby|aria|jenny|sonia|moira|tessa|fiona|emma|ava/i;
const MALE = /\bmale|david|daniel|alex|fred|george|guy|ryan|mark|tom|oliver|brian|eric/i;

// ===== Helpers =====
// Returns the browser's speech engine, or null if the browser has none.
// It is looked up when needed, not when this file loads, so tests can supply a fake one.
const getSynth = () =>
  typeof window !== "undefined" && "speechSynthesis" in window ? window.speechSynthesis : null;

// Picks an English voice whose name suggests the given sex, else any English voice.
function pickVoice(voices, sex) {
  const english = voices.filter((v) => /^en/i.test(v.lang));
  const match = sex === "f"
    ? english.find((v) => FEMALE.test(v.name))
    : english.find((v) => MALE.test(v.name) && !FEMALE.test(v.name));
  return match || english[0] || null;
}

// ===== Hooks =====
// Returns speak, cancel and isSpeaking. When the voice cannot be used it also sets `silent`
// (the customer still "talks" for a while, and the caller should show the words as text) and a notice.
export default function useSpeech() {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [notice, setNotice] = useState(null);
  const [silent, setSilent] = useState(false);
  const voicesRef = useRef([]);
  const tokenRef = useRef(0);
  const timersRef = useRef([]);

  // Cancels all pending timeouts.
  const clearTimers = () => {
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
  };

  useEffect(() => {
    const synth = getSynth();
    if (!synth) return;
    // Stores the voices, which some browsers only provide after a delay.
    const load = () => { voicesRef.current = synth.getVoices(); };
    load();
    synth.addEventListener("voiceschanged", load);
    return () => {
      synth.removeEventListener("voiceschanged", load);
      synth.cancel();
      clearTimers();
    };
  }, []);

  // ===== Speech controls =====
  // Stops talking and makes callbacks from the old utterance be ignored.
  const cancel = useCallback(() => {
    tokenRef.current++;
    clearTimers();
    getSynth()?.cancel();
    setIsSpeaking(false);
  }, []);

  // Marks the customer as speaking for about as long as the text would take, without sound.
  const fakeTalk = useCallback((token, text, rate) => {
    setIsSpeaking(true);
    const ms = (text.length * FAKE_MS_PER_CHAR) / rate;
    timersRef.current.push(setTimeout(() => {
      if (token === tokenRef.current) setIsSpeaking(false);
    }, ms));
  }, []);

  // Speaks the text with the given pitch, rate and voice.
  // Falls back to silent talking if the voice is missing or does not start.
  const speak = useCallback((text, { pitch = 1, rate = 1, sex } = {}) => {
    cancel();
    setNotice(null);
    setSilent(false);
    const token = tokenRef.current;
    const synth = getSynth();

    if (!synth) {
      setSilent(true);
      setNotice("Your browser has no built-in voice, so the order is written in the speech bubble.");
      fakeTalk(token, text, rate);
      return;
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "en-US";
    utterance.pitch = pitch;
    utterance.rate = Math.min(2, rate);
    const voice = pickVoice(voicesRef.current, sex);
    if (voice) utterance.voice = voice;

    let started = false;
    // Marks speaking as started, unless a newer call has replaced this one.
    utterance.onstart = () => {
      if (token !== tokenRef.current) return;
      started = true;
      setIsSpeaking(true);
    };
    // Marks speaking as finished when the voice ends or fails.
    utterance.onend = utterance.onerror = () => {
      if (token !== tokenRef.current) return;
      clearTimers();
      setIsSpeaking(false);
    };

    synth.speak(utterance);

    timersRef.current.push(setTimeout(() => {
      if (token !== tokenRef.current || started) return;
      const fallbackToken = ++tokenRef.current;
      synth.cancel();
      setSilent(true);
      setNotice("The voice didn't start, so the order is written in the speech bubble.");
      fakeTalk(fallbackToken, text, rate);
    }, START_TIMEOUT_MS));
  }, [cancel, fakeTalk]);

  return { speak, cancel, isSpeaking, notice, silent };
}
