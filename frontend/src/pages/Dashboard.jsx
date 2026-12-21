// The Simulator page: pick settings, then take a pixel customer's order.
// React imports
import { useCallback, useEffect, useRef, useState } from "react";

// Component imports
import RestaurantSelector from "../components/ui/RestaurantSelector"
import Introduction from "../components/ui/Introduction"
import StartOrder from "../components/ui/StartOrder"
import SpeedController from "../components/controllers/SpeedController";
import GameModal from "../components/game/GameModal";
import LevelSelector from "../components/controllers/LevelSelector";

// Game data imports
import { getLevel } from "../components/game/levels";
import { randomCustomer } from "../components/game/customers";

// Icon imports
import { CiCircleQuestion } from "react-icons/ci";

// API, parsing and speech imports
import { fetchCheckAnswer, fetchOrderText } from "../api/Restaurant";
import { parseOrderText } from "../utils/parseOrderText";
import useSpeech from "../hooks/useSpeech";

const PASS_SCORE = 80;          // overall score shown as a pass on the summary
const ITEM_MATCH_SCORE = 80;    // name similarity (%) for a served item to count as right
const REACTION_MS = 1600;       // how long the customer shows each reaction
const LEAVE_TRANSITION_MS = 500;
const HAPPY_LINE = "Thank you!";
const ANGRY_LINE = "That's not what I want to order.";
const LATE_LINE = "You are so late!";

// ===== Page =====
// Simulator page: game settings, and the state of the current round.
export default function Dashboard() {
    const [restaurantId, setRestaurantId] = useState(0);
    const [text, setText] = useState("");
    const [showAnswer, setShowAnswer] = useState(false);
    const [newRate, setNewRate] = useState(1);
    const [freeText, setFreeText] = useState("")
    const [result, setResult] = useState([])
    const [overallScore, setOverallScore] = useState(0);
    const [details, setDetails] = useState([]);           // per-item breakdown from the backend
    const [level, setLevel] = useState(1);
    const [deadline, setDeadline] = useState(null);       // ms timestamp the current item must be served by (timed levels)
    const [timedOut, setTimedOut] = useState(false);
    const [isBusy, setIsBusy] = useState(false);         // checking an item or customer reacting
    const [customer, setCustomer] = useState(null);
    const [isOrder, setIsOrder] = useState(false);       // game window open
    const { speak, cancel, isSpeaking, notice } = useSpeech();
    const [isShowInstruction, setIsShowInstruction] = useState(false);
    const [customerMood, setCustomerMood] = useState(null); // null | "happy" | "angry"
    const [isLeaving, setIsLeaving] = useState(false);
    const [hasLeft, setHasLeft] = useState(false);
    const timers = useRef([]);
    const round = useRef(0);                              // bumps on new customer/close, so stale async work is ignored

    const [served, setServed] = useState([])            // every item the player has served this round
    const [remaining, setRemaining] = useState([])      // ordered items not yet served correctly

    const levelConfig = getLevel(level);
    const secondsPerItem = levelConfig.secondsPerItem;

    // "late" uses the angry animation with its own line.
    const customerState = customerMood === "late" ? "angry" : customerMood ?? (isSpeaking ? "talking" : "idle");
    const customerMessage =
        customerMood === "happy" ? HAPPY_LINE :
        customerMood === "angry" ? ANGRY_LINE :
        customerMood === "late" ? LATE_LINE : null;

    // Timed levels: the first item's clock starts when the customer finishes saying the order.
    const waitingForOrderSpeech = useRef(false);
    const orderSpeechStarted = useRef(false);
    useEffect(() => {
        if (!waitingForOrderSpeech.current) return
        if (isSpeaking) {
            orderSpeechStarted.current = true
        } else if (orderSpeechStarted.current) {
            waitingForOrderSpeech.current = false
            setDeadline(Date.now() + secondsPerItem * 1000)
        }
    }, [isSpeaking, secondsPerItem])

    // ===== Timers =====
    // Cancels the pending reaction and leave delays.
    const clearTimers = () => {
        timers.current.forEach(clearTimeout)
        timers.current = []
    }

    // Returns a promise that resolves after ms; clearTimers can cancel it.
    const wait = (ms) => new Promise(resolve => timers.current.push(setTimeout(resolve, ms)))

    // Stop pending mood/leave timers if the page is left mid-game.
    useEffect(() => clearTimers, [])

    // Fire the time-up handler when the current item's deadline passes.
    const timeUpRef = useRef(null)
    useEffect(() => {
        if (deadline == null) return
        const t = setTimeout(() => timeUpRef.current?.(), Math.max(0, deadline - Date.now()))
        return () => clearTimeout(t)
    }, [deadline])

    // ===== Settings handlers =====
    // Speeds up the voice by 0.1, up to 1.2.
    const increaseSpeed = () => {
        if (newRate >= 1.2) {
            alert("1.2 is the maximum")
        } else {
            setNewRate(parseFloat((newRate + 0.1).toFixed(1)));
        }
    }

    // Slows the voice by 0.1, down to 0.7.
    const decreaseSpeed = () => {
        if (newRate <= 0.7) {
            alert("0.7 is the minimum")
        } else {
            setNewRate(parseFloat((newRate - 0.1).toFixed(1)));
        }
    }

    // ===== Speech =====
    // Reads the order in this customer's voice at the chosen speed.
    const sayOrder = (orderText, who) => {
        speak(orderText, { pitch: who.pitch, rate: who.rate * newRate, sex: who.sex })
    }

    // ===== Round handlers =====
    // Fetches a new order, resets the round, picks a customer and starts them talking.
    const getOrder = async () => {
        if (restaurantId === 0) {
            alert("Please choose the restaurant")
            return
        }

        cancel()
        clearTimers()
        const thisRound = ++round.current
        let res
        try {
            res = await fetchOrderText(restaurantId, { minItems: levelConfig.minItems, maxItems: levelConfig.maxItems });
        } catch (e) {
            alert(e.message)
            return
        }
        if (thisRound !== round.current) return
        const who = randomCustomer()
        setCustomer(who)
        setText(res.text)
        setResult(res.answers ?? [])
        setRemaining(res.answers ?? [])
        setDeadline(null)
        setTimedOut(false)
        waitingForOrderSpeech.current = secondsPerItem != null
        orderSpeechStarted.current = false
        setServed([])
        setFreeText("")
        setShowAnswer(false)
        setDetails([])
        setIsBusy(false)
        setCustomerMood(null)
        setIsLeaving(false)
        setHasLeft(false)
        setIsOrder(true)
        sayOrder(res.text, who)
    };

    // Says the current order again.
    const handleReplay = () => {
        if (!customer || !text) return
        sayOrder(text, customer)
    }

    // Closes the game window and discards anything still pending.
    const handleCloseGame = useCallback(() => {
        round.current++
        cancel()
        clearTimers()
        waitingForOrderSpeech.current = false
        setDeadline(null)
        setIsOrder(false)
        setIsBusy(false)
        setCustomerMood(null)
        setIsLeaving(false)
        setHasLeft(false)
    }, [cancel])

    // Makes the current customer say a short reaction.
    const sayLine = (line) => {
        if (customer) speak(line, { pitch: customer.pitch, rate: customer.rate, sex: customer.sex })
    }

    // Checks one served item: the customer thanks or complains, and one try is used.
    // Tries equal the number of items ordered; the summary shows when they run out.
    const handleServe = async () => {
        if (isBusy || hasLeft) return
        const [item] = parseOrderText(freeText)
        if (!item) return
        const thisRound = round.current

        setIsBusy(true)
        setDeadline(null)   // clock pauses while the customer reacts
        waitingForOrderSpeech.current = false
        setFreeText("")
        const nextServed = [...served, item]
        setServed(nextServed)

        let check
        try {
            check = await fetchCheckAnswer([item], remaining)
        } catch (e) {
            alert(e.message)
            setServed(served)
            setIsBusy(false)
            return
        }
        if (thisRound !== round.current) return

        // Best match among items still waiting to be served; needs the right qty and a close name.
        let matchIndex = -1
        let bestScore = 0
        ;(check.details ?? []).forEach((d, i) => {
            if (d.qtyCorrect && d.itemScore >= ITEM_MATCH_SCORE && d.itemScore > bestScore) {
                bestScore = d.itemScore
                matchIndex = i
            }
        })
        const correct = matchIndex !== -1
        if (correct) setRemaining(prev => prev.filter((_, i) => i !== matchIndex))

        setCustomerMood(correct ? "happy" : "angry")
        sayLine(correct ? HAPPY_LINE : ANGRY_LINE)
        await wait(REACTION_MS)
        if (thisRound !== round.current) return

        if (nextServed.length < result.length) {
            setCustomerMood(null)
            setIsBusy(false)
            if (secondsPerItem != null) setDeadline(Date.now() + secondsPerItem * 1000)
            return
        }

        await finishRound(nextServed, thisRound)
    }

    // Time ran out: the customer complains and leaves, and unserved items count as missed.
    const handleTimeUp = async () => {
        if (isBusy || hasLeft) return
        const thisRound = round.current
        setDeadline(null)
        setIsBusy(true)
        setTimedOut(true)
        setFreeText("")
        setCustomerMood("late")
        sayLine(LATE_LINE)
        await wait(REACTION_MS)
        if (thisRound !== round.current) return
        await finishRound(served, thisRound)
    }

    // Scores everything served against the full order, then shows the summary.
    const finishRound = async (servedItems, thisRound) => {
        let summary = { overallScore: 0, details: [] }
        if (servedItems.length > 0) {
            try {
                summary = await fetchCheckAnswer(servedItems, result)
            } catch (e) {
                alert(e.message)
            }
        }
        if (thisRound !== round.current) return

        // Nothing served (or scoring failed): every ordered item is a miss.
        const summaryDetails = summary.details?.length ? summary.details : result.map(r => ({
            expectedItem: r.item, expectedQty: r.qty, userItem: null, userQty: null,
            itemScore: 0, qtyCorrect: false, finalScore: 0,
        }))
        setOverallScore(summary.overallScore ?? 0)
        setDetails(summaryDetails)

        setIsLeaving(true)
        await wait(LEAVE_TRANSITION_MS)
        if (thisRound !== round.current) return
        setHasLeft(true)
        setCustomerMood(null)
        setIsLeaving(false)
        setIsBusy(false)
    }

    timeUpRef.current = handleTimeUp

    return(
        <div className="text-white text-center w-full">
            <div className="h-24 flex justify-center items-center my-3">
                <Introduction/>
            </div>
            <div className="flex justify-center h-full mb-5">
                <div className="flex flex-col justify-center items-center gap-3 bg-gray-700 border border-gray-600 w-1/2 rounded-lg relative pb-5">
                    <div className="w-full text-center text-2xl mt-4 font-semibold"> Simulation Panel </div>
                    <div onClick={() => setIsShowInstruction(v => !v)} className="absolute right-2 top-4 mt-5 -translate-y-1/2 group cursor-pointer text-xl">
                        <CiCircleQuestion />
                        <span className="absolute right-0 top-6 hidden group-hover:block bg-gray-800 text-white text-xs px-2 py-1 rounded whitespace-nowrap border border-gray-600">
                            Show Instructions
                        </span>
                    </div>

                    <div className="w-5/6">
                        <p className="text-xs text-gray-400 text-left italic mb-2 font-bold"> Choose your level</p>
                        <LevelSelector level={level} setLevel={setLevel}/>
                    </div>

                    <div className="w-5/6">
                        <p className="text-xs text-gray-400 text-left italic mb-2 font-bold"> Adjust the speaking speed</p>
                        <div className="w-full flex gap-3">
                            <SpeedController newRate={newRate} decreaseSpeed={decreaseSpeed} increaseSpeed={increaseSpeed}/>
                        </div>
                    </div>

                    <div className="w-5/6 mt-2">
                        <p className="text-xs text-gray-400 text-left italic mb-2 font-bold">Select your preferred restaurant </p>
                        <div className="w-full flex justify-center items-center">
                            <RestaurantSelector setRestaurantId={setRestaurantId}/>
                        </div>
                    </div>
                    <div className="w-5/6 mt-2">
                        <StartOrder getOrder={getOrder}/>
                    </div>

                    {isShowInstruction && (
                        <div className="w-5/6 bg-gray-800 border border-gray-600 rounded-lg px-4 py-3 text-xs text-gray-300 text-left space-y-1">
                            <h1 className="text-center text-lg font-semibold text-gray-50"> Instructions </h1>
                            <p>⓪ Pick a <span className="text-white font-medium">level</span>. Level 2 and 3 give you 7.5 seconds per item once the customer finishes talking. Too slow and they leave! Level 3 orders 5+ items.</p>
                            <p>① Set your preferred <span className="text-white font-medium">speaking speed</span>. Each customer has their own voice. (optional)</p>
                            <p>② Select a <span className="text-white font-medium">restaurant</span> from the dropdown. (required)</p>
                            <p>③ Press <span className="text-white font-medium">Start Order</span>. A customer walks up and says their order.</p>
                            <p>④ Press <span className="text-white font-medium">Replay</span> if you missed something, or <span className="text-white font-medium">Show order</span> to read it.</p>
                            <p>⑤ Type <span className="text-white font-medium">one item</span> at a time, e.g. "2x burger", and press <span className="text-white font-medium">Enter</span> or <span className="text-white font-medium">Serve</span>. The customer says "Thank you!" if it's right, or complains if it isn't.</p>
                            <p>⑥ You get one serve per item they ordered. When you run out, the customer leaves and your <span className="text-white font-medium">results</span> appear.</p>
                        </div>
                    )}
                </div>
            </div>

            {isOrder && customer && (
                <GameModal
                    customer={customer}
                    customerState={customerState}
                    customerMessage={customerMessage}
                    isLeaving={isLeaving}
                    hasLeft={hasLeft}
                    isSpeaking={isSpeaking}
                    notice={notice}
                    text={text}
                    showAnswer={showAnswer}
                    onToggleAnswer={() => setShowAnswer(v => !v)}
                    freeText={freeText}
                    setFreeText={setFreeText}
                    orders={served}
                    details={details}
                    attemptsTotal={result.length}
                    attemptsUsed={served.length}
                    levelName={levelConfig.name}
                    secondsPerItem={secondsPerItem}
                    deadline={deadline}
                    timedOut={timedOut}
                    isBusy={isBusy}
                    overallScore={overallScore}
                    passScore={PASS_SCORE}
                    onServe={handleServe}
                    onReplay={handleReplay}
                    onNext={getOrder}
                    onClose={handleCloseGame}
                />
            )}
        </div>
    )
}
