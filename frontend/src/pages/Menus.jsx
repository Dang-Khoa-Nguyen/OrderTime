// The Menus page: pick a restaurant, see and change its items, and add items by uploading a menu photo.

// React imports
import { useEffect, useRef, useState } from "react";

// Routing imports
import { Link } from "react-router-dom";

// API, hook and login imports
import {
  fetchAddItem, fetchEditItem, fetchDeleteItem,
  fetchDeleteRestaurant, fetchUploadMenu, fetchAiUsage,
} from "../api/Restaurant";
import { loadMenu, getCachedMenu, forgetMenu } from "../utils/menuCache";
import useRestaurant from "../hooks/useRestaurant";
import { useAuth } from "../context/AuthContext";

// Component imports
import RestaurantList from "../components/menus/RestaurantList";
import ItemsTable from "../components/menus/ItemsTable";
import ItemForm from "../components/menus/ItemForm";
import UploadConfirm from "../components/menus/UploadConfirm";
import UpgradeAccountModal from "../components/models/UpgradeAccountModal";

// ===== Components =====
// Holds the selected restaurant, its items and the upload state, and passes them to the menu components.
export default function Menus() {
  const { user, isAnonymous } = useAuth();
  const { restaurants, loading: restaurantsLoading, reload } = useRestaurant();
  const [selectedId, setSelectedId] = useState(0);
  const [items, setItems] = useState([]);
  const [editing, setEditing] = useState(null);
  const [pendingFile, setPendingFile] = useState(null);
  const [usage, setUsage] = useState(null);       // {remaining, limit} for signed-up users
  const [busy, setBusy] = useState(false);
  const [addingRestaurant, setAddingRestaurant] = useState(null);   // name of the restaurant being created
  const [deletingRestaurant, setDeletingRestaurant] = useState(false);
  const [savingItem, setSavingItem] = useState(false);
  const [pendingItemName, setPendingItemName] = useState(null);     // name of the item being added
  const [deletingItemId, setDeletingItemId] = useState(null);
  const [itemsLoading, setItemsLoading] = useState(false);
  const [showUpgrade, setShowUpgrade] = useState(false);
  const [listError, setListError] = useState(null);
  const [itemError, setItemError] = useState(null);
  const [uploadError, setUploadError] = useState(null);
  const fileInput = useRef(null);
  const shownId = useRef(0); // the restaurant whose items should be on screen, so a slow older load cannot replace them
  const uploadButton = useRef(null);

  const mine = restaurants.filter((r) => r.user_id && r.user_id === user?.id);
  const demos = restaurants.filter((r) => !r.user_id);
  const current = restaurants.find((r) => r.id === selectedId);
  const canEdit = !!current && current.user_id === user?.id;

  // ===== Data loading =====
  // Loads the items of the selected restaurant: from the menu cache if it is there, otherwise from the database.
  // With `fresh` it always asks the database and updates the cache (used after the menu was changed).
  const loadItems = async (id = selectedId, { fresh = false } = {}) => {
    if (!id) return setItems([]);
    try {
      const loaded = await loadMenu(id, { fresh });
      if (shownId.current === id) setItems(loaded);
    } catch (e) {
      if (shownId.current === id) setItems([]);
    } finally {
      if (shownId.current === id) setItemsLoading(false);
    }
  };

  // Picks a restaurant to show once the list has loaded: the first of the user's own, otherwise the first demo.
  useEffect(() => {
    if (selectedId || restaurants.length === 0) return;
    setSelectedId((mine[0] ?? demos[0] ?? restaurants[0]).id);
  }, [restaurants]); // eslint-disable-line react-hooks/exhaustive-deps

  // Reloads the items whenever another restaurant is chosen, and stops any edit in progress.
  useEffect(() => {
    setEditing(null);
    setItemError(null);
    setUploadError(null);
    shownId.current = selectedId;
    // A cached menu shows straight away; otherwise "Loading items…" shows until it arrives from the database.
    const cached = selectedId ? getCachedMenu(selectedId) : null;
    setItems(cached ?? []);
    setItemsLoading(!!selectedId && !cached);
    if (!cached) loadItems(selectedId);
  }, [selectedId]); // eslint-disable-line react-hooks/exhaustive-deps

  // Asks how many AI uploads a signed-up user has left.
  const loadUsage = () => {
    if (isAnonymous) return;
    fetchAiUsage().then(setUsage).catch(() => setUsage(null)); // the server enforces the limit anyway
  };
  useEffect(loadUsage, [isAnonymous]); // eslint-disable-line react-hooks/exhaustive-deps

  // ===== Handlers: restaurants =====
  // Creates a restaurant with this name and selects it. Returns true if it worked.
  const handleAddRestaurant = async (name) => {
    setListError(null);
    setAddingRestaurant(name);
    try {
      const formData = new FormData();
      formData.append("restaurant_id", "0");
      formData.append("name", name);
      const data = await fetchUploadMenu(formData, 0);
      await reload();
      if (data.restaurant_id) setSelectedId(data.restaurant_id);
      return true;
    } catch (e) {
      setListError(e.message || "Could not create the restaurant.");
      return false;
    } finally {
      setAddingRestaurant(null);
    }
  };

  // Deletes the selected restaurant after the user confirms.
  const handleDeleteRestaurant = async () => {
    if (!current) return;
    if (!window.confirm(`Delete "${current.name}" and all its menu items?\n\nThis cannot be undone.`)) return;
    setDeletingRestaurant(true);
    try {
      const data = await fetchDeleteRestaurant(current.id);
      if (!data.success) throw new Error("This restaurant can't be deleted.");
      forgetMenu(current.id);
      setSelectedId(0);
      await reload();
    } catch (e) {
      setItemError(e.message);
    } finally {
      setDeletingRestaurant(false);
    }
  };

  // ===== Handlers: items =====
  // Adds a new item, or saves the edited one. Returns true if it worked.
  const handleSaveItem = async (values) => {
    setItemError(null);
    if (!values.name) {
      setItemError("Please enter an item name.");
      return false;
    }
    if (!values.price || isNaN(Number(values.price))) {
      setItemError("Please enter a price, such as 5.50.");
      return false;
    }
    setSavingItem(true);
    if (!editing) setPendingItemName(values.name);
    try {
      const formData = new FormData();
      if (editing) formData.append("id", editing.id);
      else formData.append("restaurant_id", selectedId);
      formData.append("name", values.name);
      formData.append("price", values.price);
      formData.append("category_type", values.category_type);
      const data = editing ? await fetchEditItem(formData) : await fetchAddItem(formData);
      if (!data.success) throw new Error("The item could not be saved.");
      setEditing(null);
      await loadItems(selectedId, { fresh: true });
      return true;
    } catch (e) {
      setItemError(e.message);
      return false;
    } finally {
      setSavingItem(false);
      setPendingItemName(null);
    }
  };

  // Deletes one item and reloads the table.
  const handleDeleteItem = async (item) => {
    setItemError(null);
    setDeletingItemId(item.id);
    try {
      await fetchDeleteItem(item.id);
      if (editing?.id === item.id) setEditing(null);
      await loadItems(selectedId, { fresh: true });
    } catch (e) {
      setItemError(e.message);
    } finally {
      setDeletingItemId(null);
    }
  };

  // ===== Handlers: menu photo upload =====
  // Remembers the chosen photo and opens the confirm dialog (nothing is sent yet).
  const handleFileChosen = (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (file) setPendingFile(file);
  };

  // Closes the confirm dialog without sending anything.
  const cancelUpload = () => setPendingFile(null);

  // Sends the photo after the user confirmed, then reloads the items and the uploads left.
  const confirmUpload = async () => {
    const file = pendingFile;
    setPendingFile(null);
    setBusy(true);
    setUploadError(null);
    try {
      const formData = new FormData();
      formData.append("restaurant_id", selectedId);
      formData.append("name", current.name);
      formData.append("file", file);
      await fetchUploadMenu(formData, selectedId);
      await loadItems(selectedId, { fresh: true });
    } catch (e) {
      setUploadError(e.message || "Could not read the menu photo.");
    } finally {
      setBusy(false);
      loadUsage();
    }
  };

  const noUploadsLeft = usage?.remaining === 0;

  return (
    <main className="mx-auto box-border flex min-h-[calc(100vh-52px)] max-w-[1280px] flex-wrap content-start gap-x-10 gap-y-6 bg-latte p-[clamp(12px,2.5vw,32px)] text-espresso">
      <RestaurantList
        mine={mine}
        demos={demos}
        selectedId={selectedId}
        onPick={setSelectedId}
        onAdd={handleAddRestaurant}
        error={listError}
        adding={addingRestaurant}
        loading={restaurantsLoading}
      />

      <section aria-label="Menu items" className="box-border min-w-0 flex-[3_1_min(100%,560px)] self-start rounded-panel bg-[#FFFFFF] p-[clamp(18px,2.3vw,30px)]">
        {!current ? (
          <p className="m-0 text-cocoa">Choose a restaurant on the left to see its menu.</p>
        ) : (
          <>
            <div className="mb-[18px] flex flex-wrap items-center justify-between gap-3.5">
              <h1 className="m-0 font-heading text-[clamp(28px,3vw,38px)] font-extrabold leading-[1.1] tracking-tight">{current.name}</h1>
              <Link to={`/?menu=${current.id}`} className="inline-flex h-[50px] items-center rounded-control bg-amber px-[22px] font-heading text-lg font-bold text-espresso no-underline">
                Play this menu
              </Link>
            </div>

            <ItemsTable
              items={items}
              canEdit={canEdit}
              onEdit={setEditing}
              onDelete={handleDeleteItem}
              pendingName={pendingItemName}
              deletingId={deletingItemId}
              loading={itemsLoading}
            />
            {items.length === 0 && !itemsLoading && !pendingItemName && (
              <p className="my-[18px] text-cocoa">
                Nothing on this menu yet.{canEdit && " Add the first item below or upload a photo of the menu."}
              </p>
            )}

            {canEdit && (
              <div>
                <ItemForm editing={editing} onSave={handleSaveItem} onCancelEdit={() => setEditing(null)} error={itemError} saving={savingItem} />

                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t-2 border-dashed border-mocha pt-5">
                  {isAnonymous ? (
                    <>
                      <div>
                        <strong className="font-bold">AI menu upload is for signed-up users</strong>
                        <br />Create a free account to read a menu from a photo.
                      </div>
                      <button type="button" onClick={() => setShowUpgrade(true)} className="h-[50px] rounded-control border-2 border-mocha bg-[#FFFFFF] px-5 font-heading text-[17px] font-bold text-espresso">
                        Create account
                      </button>
                    </>
                  ) : (
                    <>
                      <div>
                        <strong className="font-bold">Have a photo of the menu?</strong>
                        <br />AI reads it and fills in the items.{" "}
                        {usage && (noUploadsLeft
                          ? "You have used all your AI uploads. You can still add items by hand."
                          : `${usage.remaining} of ${usage.limit} AI uploads left.`)}
                      </div>
                      <input ref={fileInput} type="file" accept=".csv,.pdf,.png,.jpg,.jpeg" aria-label="Menu photo" className="hidden" onChange={handleFileChosen} />
                      <button
                        ref={uploadButton}
                        type="button"
                        disabled={busy || noUploadsLeft}
                        onClick={() => fileInput.current?.click()}
                        className="h-[50px] rounded-control border-2 border-mocha bg-[#FFFFFF] px-5 font-heading text-[17px] font-bold text-espresso disabled:opacity-50"
                      >
                        {busy ? "Reading the menu…" : "Upload menu photo"}
                      </button>
                    </>
                  )}
                </div>
                {uploadError && <p role="alert" className="mb-0 mt-2 font-semibold text-wrong">{uploadError}</p>}

                <div className="mt-6 border-t border-line pt-4">
                  <button type="button" onClick={handleDeleteRestaurant} disabled={deletingRestaurant} className="h-11 rounded-control border-2 border-wrong bg-[#FFFFFF] px-4 font-heading font-bold text-wrong disabled:opacity-60">
                    {deletingRestaurant ? "Deleting…" : "Delete restaurant"}
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </section>

      {pendingFile && (
        <UploadConfirm
          fileName={pendingFile.name}
          restaurantName={current?.name}
          remaining={usage?.remaining ?? "?"}
          onConfirm={confirmUpload}
          onCancel={cancelUpload}
        />
      )}
      {showUpgrade && <UpgradeAccountModal onClose={() => setShowUpgrade(false)} />}
    </main>
  );
}
