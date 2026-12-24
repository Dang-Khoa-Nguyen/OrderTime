// Tests for the game rules in useGame: phases, locking, matching, tries, the timer and the result.

// Test framework imports
import { renderHook, act } from "@testing-library/react";

// Code under test and the things it talks to
import useGame from "./useGame";
import { fetchOrderText } from "../api/Restaurant";

// ===== Fakes =====
// The backend is replaced by a fixed order, so no network is used.
jest.mock("../api/Restaurant", () => ({ fetchOrderText: jest.fn() }));

// The browser voice is replaced by one the test controls: it records what was said, and the test
// decides when the customer starts and stops talking.
const mockSpeech = { spoken: [], setSpeaking: null, silent: false };
jest.mock("./useSpeech", () => {
  const React = require("react");
  return {
    __esModule: true,
    // The fake useSpeech hook.
    default: () => {
      const [isSpeaking, setIsSpeaking] = React.useState(false);
      mockSpeech.setSpeaking = setIsSpeaking;
      const speak = React.useCallback((text, voice) => mockSpeech.spoken.push({ text, voice }), []);
      const cancel = React.useCallback(() => setIsSpeaking(false), []);
      return { speak, cancel, isSpeaking, silent: mockSpeech.silent, notice: null };
    },
  };
});

// Who comes to the counter is fixed by each test (a calm customer by default), so the lines they say are predictable.
// Setting `forced` to null brings back the real random choice.
const mockWho = { forced: null };
jest.mock("../components/game/customers", () => {
  const actual = jest.requireActual("../components/game/customers");
  return {
    ...actual,
    // The fake customer picker.
    randomCustomer: (previousId) => mockWho.forced || actual.randomCustomer(previousId),
  };
});
const { CUSTOMERS } = jest.requireActual("../components/game/customers");
const byId = (id) => CUSTOMERS.find((c) => c.id === id);

const ORDER = {
  text: "I'd like to order 2 flat white, 1 cheese toastie. That's all I need. Thank you!",
  answers: [
    { qty: 2, item: "flat white" },
    { qty: 1, item: "cheese toastie" },
  ],
};

// ===== Helpers =====
// Moves the clock forward.
const wait = (ms) => act(() => { jest.advanceTimersByTime(ms); });

// Makes the customer talk for a moment and then stop.
const customerTalks = () => {
  act(() => mockSpeech.setSpeaking(true));
  act(() => mockSpeech.setSpeaking(false));
};

// Chooses a menu and level, presses start and lets the customer arrive and say the whole order.
async function startRound(level = 1) {
  const hook = renderHook(() => useGame());
  act(() => {
    hook.result.current.setRestaurantId("1");
    hook.result.current.setLevel(level);
  });
  await act(async () => { await hook.result.current.start(); });
  wait(60);
  wait(1000);
  customerTalks();
  return hook;
}

// Types an item and presses Enter, then waits out the customer's reaction.
const serve = (hook, text) => {
  act(() => hook.result.current.setDraft(text));
  act(() => hook.result.current.submit());
  wait(1600);
};

beforeEach(() => {
  jest.useFakeTimers();
  fetchOrderText.mockReset();
  fetchOrderText.mockResolvedValue(ORDER);
  mockSpeech.spoken = [];
  mockSpeech.silent = false;
  mockWho.forced = byId("leo");
  navigator.vibrate = jest.fn();
});
afterEach(() => {
  jest.useRealTimers();
  delete navigator.vibrate;
});

// ===== Tests: starting =====
test("starting without choosing a menu gives an error and stays in setup", async () => {
  const { result } = renderHook(() => useGame());
  await act(async () => { await result.current.start(); });

  expect(result.current.phase).toBe("setup");
  expect(result.current.error).toMatch(/choose a restaurant/i);
  expect(fetchOrderText).not.toHaveBeenCalled();
});

test("a menu with no items shows the backend's message", async () => {
  fetchOrderText.mockResolvedValue({ text: "This restaurant has no menu items." });
  const { result } = renderHook(() => useGame());
  act(() => result.current.setRestaurantId("1"));
  await act(async () => { await result.current.start(); });

  expect(result.current.phase).toBe("setup");
  expect(result.current.error).toBe("This restaurant has no menu items.");
});

test("the customer walks up and says the order in their own voice", async () => {
  const { result } = renderHook(() => useGame());
  act(() => result.current.setRestaurantId("1"));
  await act(async () => { await result.current.start(); });

  expect(result.current.phase).toBe("order");
  expect(result.current.walk).toBe("away");
  wait(60);
  expect(result.current.walk).toBe("here");
  expect(mockSpeech.spoken).toHaveLength(0);
  wait(1000);
  expect(mockSpeech.spoken[0].text).toBe(ORDER.text);
  expect(mockSpeech.spoken[0].voice.pitch).toBe(result.current.customer.pitch);
});

test("the level decides how many items are asked for", async () => {
  const { result } = renderHook(() => useGame());
  act(() => {
    result.current.setRestaurantId("1");
    result.current.setLevel(3);
  });
  await act(async () => { await result.current.start(); });

  expect(fetchOrderText).toHaveBeenCalledWith(1, { minItems: 5, maxItems: 6 });
});

test("a different customer comes each time", async () => {
  mockWho.forced = null;
  const hook = await startRound();
  const seen = [hook.result.current.customer.id];
  for (let i = 0; i < 6; i++) {
    await act(async () => { await hook.result.current.start(); });
    seen.push(hook.result.current.customer.id);
  }
  seen.slice(1).forEach((id, i) => expect(id).not.toBe(seen[i]));
});

// ===== Tests: typing the order =====
test("the input is locked while the customer is talking", async () => {
  const { result } = renderHook(() => useGame());
  act(() => result.current.setRestaurantId("1"));
  await act(async () => { await result.current.start(); });
  wait(1060);

  act(() => mockSpeech.setSpeaking(true));
  expect(result.current.inputLocked).toBe(true);
  act(() => result.current.setDraft("2x flat white"));
  act(() => result.current.submit());
  expect(result.current.triesUsed).toBe(0);

  act(() => mockSpeech.setSpeaking(false));
  expect(result.current.inputLocked).toBe(false);
});

test("a right item gets thanks and a wrong item gets a complaint", async () => {
  const hook = await startRound();

  act(() => hook.result.current.setDraft("2x flat white"));
  act(() => hook.result.current.submit());
  expect(hook.result.current.bubble).toBe("Thank you!");
  expect(mockSpeech.spoken.at(-1).text).toBe("Thank you!");
  wait(1600);

  act(() => hook.result.current.setDraft("1x pizza"));
  act(() => hook.result.current.submit());
  expect(hook.result.current.bubble).toBe("That's not what I want to order.");
});

// ===== Tests: tempers and vibration =====
test("each wrong item makes the device vibrate, a right item does not", async () => {
  const hook = await startRound();
  serve(hook, "2x flat white");
  expect(navigator.vibrate).not.toHaveBeenCalled();

  serve(hook, "1x pizza");
  expect(navigator.vibrate).toHaveBeenCalledTimes(1);
  expect(navigator.vibrate).toHaveBeenCalledWith([200]);
});

test("each wrong item shakes the customer, harder for an angry one", async () => {
  const hook = await startRound();
  expect(hook.result.current.shake.id).toBe(0);
  serve(hook, "2x flat white");
  expect(hook.result.current.shake.id).toBe(0);
  serve(hook, "1x pizza");
  expect(hook.result.current.shake).toEqual({ id: 1, strength: 1 });

  mockWho.forced = byId("arthur");
  const angry = await startRound();
  serve(angry, "1x pizza");
  expect(angry.result.current.shake.strength).toBe(3);
});

test("a wrong item does not crash where vibration is unsupported", async () => {
  delete navigator.vibrate;
  const hook = await startRound();
  act(() => hook.result.current.setDraft("1x pizza"));
  expect(() => act(() => hook.result.current.submit())).not.toThrow();
  expect(hook.result.current.bubble).toBe("That's not what I want to order.");
});

test("an old man gets angrier with every wrong item, in a harsher voice and a longer buzz", async () => {
  mockWho.forced = byId("arthur");
  fetchOrderText.mockResolvedValue({
    text: "order",
    answers: [{ qty: 1, item: "a" }, { qty: 1, item: "b" }, { qty: 1, item: "c" }],
  });
  const hook = await startRound();

  act(() => hook.result.current.setDraft("1x x"));
  act(() => hook.result.current.submit());
  expect(hook.result.current.bubble).toBe("THAT'S NOT WHAT I ORDERED!");
  expect(hook.result.current.bubbleAngry).toBe(true);
  expect(navigator.vibrate).toHaveBeenLastCalledWith([300, 100, 300, 100, 300]);
  const angryVoice = mockSpeech.spoken.at(-1).voice;
  expect(angryVoice.rate).toBeGreaterThan(byId("arthur").rate);
  expect(angryVoice.pitch).toBeLessThan(byId("arthur").pitch);
  wait(1600);

  act(() => hook.result.current.setDraft("1x y"));
  act(() => hook.result.current.submit());
  expect(hook.result.current.bubble).toBe("ARE YOU DEAF?! THAT'S WRONG!");
});

test("a calm customer's complaint is not shown as angry", async () => {
  const hook = await startRound();
  act(() => hook.result.current.setDraft("1x pizza"));
  act(() => hook.result.current.submit());
  expect(hook.result.current.bubbleAngry).toBe(false);
});

test("a wrong item is marked wrong, so it never looks right", async () => {
  const hook = await startRound();
  serve(hook, "1x pizza");
  expect(hook.result.current.marks).toEqual([false]);
});

test("a right item is shown with the menu's spelling and capitals in the result", async () => {
  const hook = await startRound();
  serve(hook, "2X FLAT WHITES");
  serve(hook, "1x pizza");
  wait(1200);
  expect(hook.result.current.rows).toEqual([
    { want: "2x flat white", got: "2x flat white", verdict: "Right" },
    { want: "1x cheese toastie", got: "1x pizza", verdict: "Wrong" },
  ]);
});

test("capital letters and a plural s are accepted", async () => {
  const hook = await startRound();
  act(() => hook.result.current.setDraft("2X FLAT WHITES"));
  act(() => hook.result.current.submit());

  expect(hook.result.current.bubble).toBe("Thank you!");
});

test("the wrong quantity is wrong", async () => {
  const hook = await startRound();
  act(() => hook.result.current.setDraft("3x flat white"));
  act(() => hook.result.current.submit());

  expect(hook.result.current.bubble).toBe("That's not what I want to order.");
});

test("the same ordered item cannot be served twice", async () => {
  const hook = await startRound();
  serve(hook, "2x flat white");
  act(() => hook.result.current.setDraft("2x flat white"));
  act(() => hook.result.current.submit());

  expect(hook.result.current.bubble).toBe("That's not what I want to order.");
});

test("while ordering, each served item is marked right or wrong but the table waits for the end", async () => {
  const hook = await startRound();
  serve(hook, "2x flat white");
  expect(hook.result.current.marks).toEqual([true]);

  expect(hook.result.current.triesUsed).toBe(1);
  expect(hook.result.current.triesLeft).toBe(1);
  expect(hook.result.current.rows).toEqual([]);
  expect(hook.result.current.rightCount).toBe(0);
});

// ===== Tests: tries and the result =====
test("one try per item, then the customer leaves and the result shows", async () => {
  const hook = await startRound();
  serve(hook, "2x flat white");
  expect(hook.result.current.phase).toBe("order");
  serve(hook, "2x banana bread");

  expect(hook.result.current.triesLeft).toBe(0);
  expect(hook.result.current.walk).toBe("gone");
  expect(hook.result.current.phase).toBe("order");
  wait(1200);

  expect(hook.result.current.phase).toBe("result");
  expect(hook.result.current.rightCount).toBe(1);
  expect(hook.result.current.rows).toEqual([
    { want: "2x flat white", got: "2x flat white", verdict: "Right" },
    { want: "1x cheese toastie", got: "2x banana bread", verdict: "Wrong" },
  ]);
  expect(hook.result.current.leftMessage).toMatch(/has left the counter/);
});

test("no tries are left after the last item, so nothing more can be served", async () => {
  const hook = await startRound();
  serve(hook, "2x flat white");
  serve(hook, "1x cheese toastie");

  act(() => hook.result.current.setDraft("1x cola"));
  act(() => hook.result.current.submit());
  expect(hook.result.current.triesUsed).toBe(2);
});

test("change menu or level goes back to setup and forgets the round", async () => {
  const hook = await startRound();
  serve(hook, "2x flat white");
  act(() => hook.result.current.reset());
  wait(5000);

  expect(hook.result.current.phase).toBe("setup");
  expect(hook.result.current.triesUsed).toBe(0);
  expect(hook.result.current.timer.show).toBe(false);
});

test("pressing change menu while the order is loading ignores the late answer", async () => {
  let finish;
  fetchOrderText.mockReturnValue(new Promise((resolve) => { finish = resolve; }));
  const { result } = renderHook(() => useGame());
  act(() => result.current.setRestaurantId("1"));
  act(() => { result.current.start(); });
  act(() => result.current.reset());
  await act(async () => { finish(ORDER); });

  expect(result.current.phase).toBe("setup");
});

// ===== Tests: the timer =====
test("level 1 has no timer", async () => {
  const hook = await startRound(1);
  expect(hook.result.current.timer.show).toBe(false);
});

test("the timer starts only after the customer finishes the order", async () => {
  const hook = renderHook(() => useGame());
  act(() => {
    hook.result.current.setRestaurantId("1");
    hook.result.current.setLevel(2);
  });
  await act(async () => { await hook.result.current.start(); });
  wait(1060);
  act(() => mockSpeech.setSpeaking(true));
  wait(6000);
  expect(hook.result.current.timer.left).toBe(7.5);

  act(() => mockSpeech.setSpeaking(false));
  wait(2000);
  expect(hook.result.current.timer.left).toBeCloseTo(5.5, 0);
});

test("the timer starts again for the next item straight after each serve", async () => {
  const hook = await startRound(2);
  wait(4000);
  expect(hook.result.current.timer.left).toBeLessThan(4);

  act(() => hook.result.current.setDraft("2x flat white"));
  act(() => hook.result.current.submit());
  expect(hook.result.current.timer.left).toBe(7.5);
  wait(1000);
  expect(hook.result.current.timer.left).toBeLessThan(7.5);
  expect(hook.result.current.timer.left).toBeGreaterThan(6);
});

test("when time runs out the customer storms off and unserved items are missed", async () => {
  const hook = await startRound(2);
  act(() => hook.result.current.setDraft("2x flat white"));
  act(() => hook.result.current.submit());
  wait(7600);

  expect(hook.result.current.stormed).toBe(true);
  expect(hook.result.current.bubble).toBe("You are so late!");
  expect(hook.result.current.walk).toBe("gone");
  wait(1200);

  expect(hook.result.current.phase).toBe("result");
  expect(hook.result.current.rows.map((r) => r.verdict)).toEqual(["Right", "Missed"]);
  expect(hook.result.current.leftMessage).toMatch(/stormed off/);
});

// ===== Tests: serving in any order and typing ahead =====
test("items can be served in any order", async () => {
  const hook = await startRound();
  serve(hook, "1x cheese toastie");
  serve(hook, "2x flat white");
  wait(1200);
  expect(hook.result.current.rightCount).toBe(2);
});

test("a wrong item still uses up a try", async () => {
  const hook = await startRound();
  serve(hook, "1x pizza");
  expect(hook.result.current.triesLeft).toBe(1);
});

test("on level 1 the box is locked while the customer is talking", async () => {
  const { result } = renderHook(() => useGame());
  act(() => result.current.setRestaurantId("1"));
  await act(async () => { await result.current.start(); });
  wait(1060);
  act(() => mockSpeech.setSpeaking(true));
  expect(result.current.inputLocked).toBe(true);
});

test("on levels 2 and 3 the player can serve while the order is still being said", async () => {
  for (const level of [2, 3]) {
    mockSpeech.spoken = [];
    const { result, unmount } = renderHook(() => useGame());
    act(() => {
      result.current.setRestaurantId("1");
      result.current.setLevel(level);
    });
    await act(async () => { await result.current.start(); });
    wait(1060);
    act(() => mockSpeech.setSpeaking(true));
    expect(result.current.inputLocked).toBe(false);

    act(() => result.current.setDraft("2x flat white"));
    act(() => result.current.submit());
    expect(result.current.triesUsed).toBe(1);
    expect(result.current.bubble).toBe("Thank you!");
    // The reaction is shown but not spoken, so the order can still be heard.
    expect(mockSpeech.spoken.map((s) => s.text)).toEqual([ORDER.text]);
    // The clock waits for the order to finish.
    wait(3000);
    expect(result.current.timer.left).toBe(7.5);
    act(() => mockSpeech.setSpeaking(false));
    wait(1000);
    expect(result.current.timer.left).toBeLessThan(7.5);
    unmount();
  }
});

test("on level 2 the next item can be served without waiting for the reaction", async () => {
  const hook = await startRound(2);
  act(() => hook.result.current.setDraft("1x pizza"));
  act(() => hook.result.current.submit());
  act(() => mockSpeech.setSpeaking(true)); // the customer is complaining
  expect(hook.result.current.inputLocked).toBe(false);

  act(() => hook.result.current.setDraft("2x flat white"));
  act(() => hook.result.current.submit());
  expect(hook.result.current.triesUsed).toBe(2);
  expect(hook.result.current.inputLocked).toBe(true); // no tries left
  wait(1600);
  wait(1200);
  expect(hook.result.current.phase).toBe("result");
  expect(hook.result.current.rows.map((r) => r.verdict)).toEqual(["Right", "Wrong"]);
});

// ===== Tests: no voice =====
test("without a working voice the order is written in the speech bubble", async () => {
  mockSpeech.silent = true;
  const hook = renderHook(() => useGame());
  act(() => hook.result.current.setRestaurantId("1"));
  await act(async () => { await hook.result.current.start(); });
  wait(1060);

  expect(hook.result.current.bubble).toBe(ORDER.text);
});

test("with a working voice the bubble shows dots while talking, then nothing", async () => {
  const hook = renderHook(() => useGame());
  act(() => hook.result.current.setRestaurantId("1"));
  await act(async () => { await hook.result.current.start(); });
  wait(1060);

  act(() => mockSpeech.setSpeaking(true));
  expect(hook.result.current.bubble).toBe("…");
  act(() => mockSpeech.setSpeaking(false));
  expect(hook.result.current.bubble).toBe("");
});
