// The Play page: a counter with a customer on the left and the setup, order or result panel on the right.

// React imports
import { useEffect, useState } from "react";

// Routing imports
import { useSearchParams } from "react-router-dom";

// Hook and API imports
import useGame from "../hooks/useGame";
import useRestaurant from "../hooks/useRestaurant";
import { loadMenu } from "../utils/menuCache";

// Component imports
import Counter from "../components/game/Counter";
import TimerBar from "../components/game/TimerBar";
import SetupPanel from "../components/game/SetupPanel";
import OrderPanel from "../components/game/OrderPanel";
import ResultPanel from "../components/game/ResultPanel";

// ===== Components =====
// Wires the game hook to the counter and to the panel for the current phase. It holds no game rules itself.
export default function Play() {
  const game = useGame();
  const { restaurants } = useRestaurant();
  const [menuItems, setMenuItems] = useState([]);
  const [params] = useSearchParams();
  const { setRestaurantId } = game;

  // Chooses the menu named in the address (from "Play this menu" on the Menus page).
  useEffect(() => {
    const id = Number(params.get("menu"));
    if (id) setRestaurantId(id);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Loads the dish names of the chosen menu (from the menu cache when possible) so the setup panel can list them.
  useEffect(() => {
    if (!game.restaurantId) {
      setMenuItems([]);
      return;
    }
    let cancelled = false;
    loadMenu(game.restaurantId)
      .then((items) => !cancelled && setMenuItems((items ?? []).map((i) => i.name)))
      .catch(() => !cancelled && setMenuItems([]));
    return () => {
      cancelled = true;
    };
  }, [game.restaurantId]);

  const signName = restaurants.find((r) => r.id === game.restaurantId)?.name ?? "";

  return (
    <main className="mx-auto box-border flex min-h-[calc(100vh-52px)] max-w-[1280px] flex-wrap gap-[clamp(12px,1.8vw,24px)] bg-latte p-[clamp(12px,2.5vw,32px)] text-espresso">
      <Counter
        customer={game.customer}
        walk={game.walk}
        talking={game.talking}
        bubble={game.bubble}
        bubbleAngry={game.bubbleAngry}
        shake={game.shake}
        sign={signName}
        className="flex-[1.25_1_min(100%,440px)]"
      >
        {game.phase === "setup" && (
          <div className="absolute inset-x-0 top-0 p-[clamp(18px,3vw,40px)]">
            <h1 className="m-0 font-heading text-[clamp(28px,3.6vw,48px)] font-extrabold leading-tight tracking-tight text-foam">
              Listen to the customer, then type the order
            </h1>
            <p className="mt-3.5 text-lg text-latte">
              Turn your sound on. Nobody is at the counter until you press Start order.
            </p>
          </div>
        )}
        {game.timer.show && <TimerBar left={game.timer.left} limit={game.timer.limit} />}
      </Counter>

      <section aria-label="Order" className="box-border flex min-w-0 flex-[1_1_min(100%,380px)] flex-col rounded-panel bg-[#FFFFFF] p-[clamp(18px,2.3vw,30px)]">
        {game.phase === "setup" && (
          <SetupPanel
            restaurants={restaurants}
            restaurantId={game.restaurantId}
            onPickRestaurant={game.setRestaurantId}
            menuItems={menuItems}
            level={game.level}
            onPickLevel={game.setLevel}
            onStart={game.start}
            loading={game.loading}
            error={game.error}
          />
        )}
        {game.phase === "order" && (
          <OrderPanel
            customerName={game.customer?.name}
            total={game.total}
            marks={game.marks}
            triesUsed={game.triesUsed}
            triesLeft={game.triesLeft}
            draft={game.draft}
            onDraft={game.setDraft}
            onSubmit={game.submit}
            locked={game.inputLocked}
            notice={game.notice}
          />
        )}
        {game.phase === "result" && (
          <ResultPanel
            rightCount={game.rightCount}
            total={game.total}
            message={game.leftMessage}
            rows={game.rows}
            onNext={game.start}
            onChange={game.reset}
          />
        )}
      </section>
    </main>
  );
}
