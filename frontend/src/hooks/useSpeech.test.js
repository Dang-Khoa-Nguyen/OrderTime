// Tests for useSpeech: speaking follows the voice, and a missing voice falls back to silent talking.

// Test framework imports
import { renderHook, act } from "@testing-library/react";

// Code under test
import useSpeech from "./useSpeech";

beforeEach(() => jest.useFakeTimers());
afterEach(() => {
  jest.useRealTimers();
  delete window.speechSynthesis;
  delete global.SpeechSynthesisUtterance;
});

// ===== Helpers =====
// Installs a fake browser voice. The test fires the start and end events itself.
function installVoice() {
  const utterances = [];
  window.speechSynthesis = {
    // No voices are installed.
    getVoices: () => [],
    // Voice list changes are ignored.
    addEventListener: () => {},
    // Nothing was registered, so there is nothing to remove.
    removeEventListener: () => {},
    cancel: jest.fn(),
    // Records what was asked to be spoken.
    speak: (u) => utterances.push(u),
  };
  // Stand-in utterance that only keeps the text.
  global.SpeechSynthesisUtterance = function (text) {
    this.text = text;
  };
  return utterances;
}

// ===== Tests: with a voice =====
test("isSpeaking is true only between the voice's start and end", () => {
  const utterances = installVoice();
  const { result } = renderHook(() => useSpeech());

  act(() => result.current.speak("hello", { pitch: 0.8, rate: 1.1 }));
  expect(utterances[0].pitch).toBe(0.8);
  expect(result.current.isSpeaking).toBe(false);

  act(() => utterances[0].onstart());
  expect(result.current.isSpeaking).toBe(true);
  act(() => utterances[0].onend());
  expect(result.current.isSpeaking).toBe(false);
  expect(result.current.silent).toBe(false);
});

test("if the voice never starts, it talks silently and says so", () => {
  installVoice();
  const { result } = renderHook(() => useSpeech());
  act(() => result.current.speak("hello there"));
  act(() => jest.advanceTimersByTime(1500));

  expect(result.current.silent).toBe(true);
  expect(result.current.isSpeaking).toBe(true);
  expect(result.current.notice).toMatch(/speech bubble/);
  act(() => jest.advanceTimersByTime(2000));
  expect(result.current.isSpeaking).toBe(false);
});

// ===== Tests: without a voice =====
test("a browser with no voice at all talks silently for about as long as the text takes", () => {
  const { result } = renderHook(() => useSpeech());
  act(() => result.current.speak("0123456789", { rate: 1 }));

  expect(result.current.silent).toBe(true);
  expect(result.current.isSpeaking).toBe(true);
  act(() => jest.advanceTimersByTime(649));
  expect(result.current.isSpeaking).toBe(true);
  act(() => jest.advanceTimersByTime(2));
  expect(result.current.isSpeaking).toBe(false);
});
