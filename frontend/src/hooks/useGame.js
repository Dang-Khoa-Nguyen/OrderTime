// Hook that runs one round of the ordering game: setup, the customer's order, the player's tries, the timer and the result.

// React imports
import { useEffect, useRef, useState } from "react";

// API and game data imports
import { fetchOrderText } from "../api/Restaurant";
import { getLevel } from "../components/game/levels";
import { randomCustomer } from "../components/game/customers";

// Rules and speech imports
import { parseOrderText } from "../utils/parseOrderText";
import { findMatch, buildRows, countRight } from "../utils/orderRules";
import useSpeech from "./useSpeech";

const WALK_DELAY_MS = 60;     // wait before the customer starts walking in
const SPEAK_DELAY_MS = 1000;  // the customer starts talking once they have arrived
const REACTION_MS = 1600;     // how long the customer reacts to a served item
const LEAVE_MS = 1200;        // how long the customer takes to walk away before the result shows
const HAPPY_LINE = "Thank you!";
const WRONG_LINE = "That's not what I want to order.";
const LATE_LINE = "You are so late!";
const BYE_LINE = "Bye!";

// ===== Hooks =====
// Owns every game rule. The page only shows what this hook returns and calls start, submit and reset.
// Phases: "setup" (choosing a menu and level), "order" (the customer is ordering) and "result".
// While ordering, the player gets one try per ordered item, and right or wrong is only revealed in the result.
export default function useGame() {
  const { speak, cancel, isSpeaking, silent, notice } = useSpeech();

  const [phase, setPhase] = useState("setup");
  const [restaurantId, setRestaurantId] = useState(0);
  const [level, setLevel] = useState(1);
  const [customer, setCustomer] = useState(null);
  const [orderText, setOrderText] = useState("");
  const [order, setOrder] = useState([]);
  const [typed, setTyped] = useState([]);
  const [draft, setDraft] = useState("");
  const [say, setSay] = useState(null);
  const [walk, setWalk] = useState("away");
  const [left, setLeft] = useState(0);
  const [stormed, setStormed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const levelConfig = getLevel(level);
  const limit = levelConfig.secondsPerItem;

  const round = useRef(0);            // changes whenever a round ends, so late timers do nothing
  const jobs = useRef([]);            // pending timeouts
  const clock = useRef(null);         // the countdown interval
  const lastCustomerId = useRef(null);
  const ended = useRef(false);        // true once the customer is leaving
  const onSpeechEnd = useRef(null);   // what to do when the customer stops talking
  const speechStarted = useRef(false);

  // The latest values, for timers that were set up during an earlier render.
  const live = useRef({});
  live.current = { customer, limit, isSpeaking };

  // ===== Timers =====
  // Runs `fn` after `ms`, unless the round has ended in the meantime.
  const later = (fn, ms) => {
    const thisRound = round.current;
    jobs.current.push(setTimeout(() => thisRound === round.current && fn(), ms));
  };

  // Stops the countdown.
  const stopClock = () => {
    clearInterval(clock.current);
    clock.current = null;
  };

  // Stops all timers and speech, and makes anything still pending do nothing.
  const stopAll = () => {
    round.current++;
    jobs.current.forEach(clearTimeout);
    jobs.current = [];
    stopClock();
    onSpeechEnd.current = null;
    cancel();
  };

  // Starts the countdown for one item on a timed level. When it reaches zero the customer storms off.
  const startClock = () => {
    const seconds = live.current.limit;
    if (seconds == null) return;
    stopClock();
    const endAt = Date.now() + seconds * 1000;
    setLeft(seconds);
    clock.current = setInterval(() => {
      const secondsLeft = Math.max(0, (endAt - Date.now()) / 1000);
      setLeft(secondsLeft);
      if (secondsLeft <= 0) leave(true);
    }, 100);
  };

  // ===== Speech =====
  // Makes the current customer say a line in their own voice.
  const sayAloud = (text, who = live.current.customer) => {
    if (who) speak(text, { pitch: who.pitch, rate: who.rate, sex: who.sex });
  };

  // Runs `fn` once the customer has finished talking (straight away if they are not talking).
  const afterSpeech = (fn, talkingNow) => {
    if (!talkingNow) return fn();
    onSpeechEnd.current = fn;
    speechStarted.current = true;
  };

  useEffect(() => {
    if (!onSpeechEnd.current) return;
    if (isSpeaking) {
      speechStarted.current = true;
    } else if (speechStarted.current) {
      const fn = onSpeechEnd.current;
      onSpeechEnd.current = null;
      fn();
    }
  }, [isSpeaking]);

  // ===== Round flow =====
  // The customer says goodbye (or storms off if `stormed`), walks away and then the result is shown.
  const leave = (didStorm) => {
    if (ended.current) return;
    ended.current = true;
    stopClock();
    setStormed(didStorm);
    setBusy(true);
    setSay(didStorm ? LATE_LINE : BYE_LINE);
    if (didStorm) sayAloud(LATE_LINE);
    setWalk("gone");
    later(() => {
      setPhase("result");
      setSay(null);
      setBusy(false);
    }, LEAVE_MS);
  };

  // Asks the backend for an order, brings a new customer to the counter and has them say it.
  const start = async () => {
    if (!restaurantId) {
      setError("Choose a restaurant menu first.");
      return;
    }
    stopAll();
    const thisRound = round.current;
    setError(null);
    setLoading(true);

    let res;
    try {
      res = await fetchOrderText(restaurantId, { minItems: levelConfig.minItems, maxItems: levelConfig.maxItems });
    } catch (e) {
      if (thisRound !== round.current) return;
      setLoading(false);
      setError(e.message || "Could not get an order. Try again.");
      return;
    }
    if (thisRound !== round.current) return;
    setLoading(false);
    if (!res.answers?.length) {
      setError(res.text || "This menu has no items yet.");
      return;
    }

    const who = randomCustomer(lastCustomerId.current);
    lastCustomerId.current = who.id;
    ended.current = false;
    live.current.customer = who;
    live.current.limit = limit;
    setCustomer(who);
    setOrderText(res.text);
    setOrder(res.answers.map(({ qty, item }) => ({ qty, item })));
    setTyped([]);
    setDraft("");
    setSay(null);
    setStormed(false);
    setBusy(false);
    setLeft(limit ?? 0);
    setWalk("away");
    setPhase("order");

    later(() => setWalk("here"), WALK_DELAY_MS);
    later(() => {
      // On a timed level the clock starts only after the customer has finished the whole order.
      if (limit != null) {
        onSpeechEnd.current = startClock;
        speechStarted.current = false;
      }
      sayAloud(res.text, who);
    }, SPEAK_DELAY_MS);
  };

  // ===== Player actions =====
  // Checks the item in the input box against the order. The customer thanks or complains, one try is used,
  // and after the last try the customer leaves. Does nothing while the input is locked.
  const submit = () => {
    if (inputLocked) return;
    const [item] = parseOrderText(draft);
    if (!item) return;

    const hit = findMatch(item, order, typed.map((t) => t.hit));
    const nextTyped = [...typed, { text: `${item.qty}x ${item.item}`, hit }];
    setTyped(nextTyped);
    setDraft("");

    const line = hit >= 0 ? HAPPY_LINE : WRONG_LINE;
    setSay(line);
    sayAloud(line);
    stopClock();
    if (limit != null) setLeft(limit);
    setBusy(true);

    later(() => {
      setSay(null);
      if (nextTyped.length >= order.length) {
        leave(false);
        return;
      }
      setBusy(false);
      // The clock for the next item starts when the customer has finished their reaction.
      afterSpeech(startClock, live.current.isSpeaking);
    }, REACTION_MS);
  };

  // Goes back to choosing a menu and level ("Change menu or level").
  const reset = () => {
    stopAll();
    ended.current = false;
    setLoading(false);
    setError(null);
    setBusy(false);
    setSay(null);
    setWalk("away");
    setCustomer(null);
    setOrder([]);
    setTyped([]);
    setDraft("");
    setStormed(false);
    setPhase("setup");
  };

  // Stop everything if the page is left in the middle of a round.
  useEffect(() => () => stopAll(), []); // eslint-disable-line react-hooks/exhaustive-deps

  // ===== Values for the page =====
  const triesLeft = order.length - typed.length;
  const inputLocked = phase !== "order" || walk !== "here" || isSpeaking || busy || triesLeft <= 0;

  // What the customer's bubble shows: their reaction, otherwise the order while they say it
  // (as text if the browser has no voice).
  let bubble = "";
  if (say) bubble = say;
  else if (phase === "order" && isSpeaking) bubble = silent ? orderText : "…";
  else if (phase === "order" && silent && walk === "here") bubble = orderText;

  return {
    phase,
    restaurantId,
    // Chooses the menu to play (the id may be a string from a dropdown) and clears any error.
    setRestaurantId: (id) => {
      setRestaurantId(Number(id) || 0);
      setError(null);
    },
    level,
    // Chooses the level and clears any error.
    setLevel: (value) => {
      setLevel(value);
      setError(null);
    },
    levelConfig,
    customer,
    walk,
    talking: isSpeaking,
    bubble,
    notice,
    draft,
    setDraft,
    triesLeft,
    total: order.length,
    triesUsed: typed.length,
    inputLocked,
    timer: { show: phase === "order" && limit != null, left, limit },
    loading,
    error,
    // The results are only revealed at the end of the round.
    rows: phase === "result" ? buildRows(order, typed) : [],
    rightCount: phase === "result" ? countRight(typed) : 0,
    stormed,
    leftMessage: customer
      ? stormed
        ? `${customer.name} stormed off because you ran out of time.`
        : `${customer.name} has left the counter.`
      : "",
    start,
    submit,
    reset,
  };
}
