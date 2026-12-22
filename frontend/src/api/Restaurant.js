// All calls from the frontend to the backend API, most of them sent with the user's login token.
// Login client imports
import { supabase } from "../lib/supabaseClient";

// Base address of the backend, set in frontend/.env. A trailing slash is removed, because
// "https://host//orders" is redirected by the server and the browser then blocks the request.
const API_URL = (process.env.REACT_APP_API_URL ?? "").replace(/\/+$/, "");

// ===== Auth =====
// Returns the Authorization header with the logged-in user's access token,
// or an empty object if nobody is logged in.
async function authHeader() {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  return token ? { Authorization: `Bearer ${token}` } : {};
}

// ===== Restaurant requests =====
// Gets the restaurants the user can see.
export async function fetchGetRestaurants() {
  const res = await fetch(
    `${API_URL}/orders/get_restaurants`,
    { headers: await authHeader() }
  );

  if (!res.ok) {
    throw new Error("Failed to fetch text");
  }

  return res.json();
}

// Asks for an order with recorded voice audio. The app does not call this at the moment.
export async function fetchOrders(payload) {
    const res = await fetch(`${API_URL}/orders/speak/${payload.restaurantId}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(await authHeader()),
    },
    body: JSON.stringify({
      speed: payload.speed,
      tone: payload.tone,
    }),
  });

  if (!res.ok) {
    const text = await res.text(); 
    console.error("Error response:", text);
    throw new Error("Request failed");
  }

  const data = await res.json();
  
  return data;
}

// Gets how many AI menu uploads the user has left: {allowed, remaining, limit}.
export async function fetchAiUsage() {
  const res = await fetch(`${API_URL}/orders/ai_usage`, { headers: await authHeader() });
  if (!res.ok) throw new Error("Failed to check AI uploads");
  return res.json();
}

// ===== Game requests =====
// Gets a random order's sentence and expected answers.
// minItems and maxItems set how many different dishes are ordered.
export async function fetchOrderText(restaurantId, { minItems = 1, maxItems = 3 } = {}) {
  const params = new URLSearchParams({ min_items: minItems, max_items: maxItems });
  const res = await fetch(
    `${API_URL}/orders/${restaurantId}?${params}`,
    { headers: await authHeader() }
  );

  if (!res.ok) {
    const error = await res.json().catch(() => ({}));
    console.error("Server error:", error);
    throw new Error(error.message || "Failed to fetch order");
  }

  return res.json();
}

// ===== Menu requests =====
// Gets the menu items of one restaurant.
export async function fetchRestaurantMenu(restaurantId) {
  const res = await fetch(
    `${API_URL}/orders/get_items/${restaurantId}`,
    {
      method: "GET",
      headers: await authHeader(),
    });

  if (!res.ok) {
    const error = await res.json();
    console.error("Server error:", error); 
    throw new Error(error.message || "Failed to upload menu");
  }

  return res.json();
}

// Sends what the player typed and what was ordered, and gets the scores back.
export async function fetchCheckAnswer(answer, result) {
  const res = await fetch(
    `${API_URL}/orders/check_answer`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json", ...(await authHeader()) },
      body: JSON.stringify({ answer, result })
    });

  if (!res.ok) {
    const error = await res.json();
    console.error("Server error:", error); 
    throw new Error(error.message || "Failed to submit answer");
  }

  return res.json();
}

// Creates a restaurant and/or uploads a menu file for the AI to read.
export async function fetchUploadMenu(formData,restaurantId) {
  const res = await fetch(
    `${API_URL}/orders/${restaurantId}`,
    {
      method: "POST",
      headers: await authHeader(),
      body: formData,
    });

  if (!res.ok) {
    const error = await res.json().catch(() => ({}));
    console.error("Server error:", error);
    throw new Error(error.error || error.message || "Failed to upload menu");
  }

  return res.json();
}

// Deletes a restaurant together with its items.
export async function fetchDeleteRestaurant(restaurantId) {
  const res = await fetch(
    `${API_URL}/orders/${restaurantId}`,
    {
      method: "DELETE",
      headers: await authHeader(),
    });

  if (!res.ok) {
    const error = await res.json();
    console.error("Server error:", error); 
    throw new Error(error.message || "Failed to upload menu");
  }

  return res.json();
}

// Deletes one menu item.
export async function fetchDeleteItem(itemId) {
  const res = await fetch(
    `${API_URL}/orders/delete_item/${itemId}`,
    {
      method: "DELETE",
      headers: await authHeader(),
    });

  if (!res.ok) {
    const error = await res.json();
    console.error("Server error:", error); 
    throw new Error(error.message || "Failed to upload menu");
  }

  return res.json();
}

// Adds one menu item from form data.
export async function fetchAddItem(formData) {
  const res = await fetch(
    `${API_URL}/orders/add_item`,
    {
      method: "POST",
      headers: await authHeader(),
      body: formData
    });

  if (!res.ok) {
    const error = await res.json();
    console.error("Server error:", error); 
    throw new Error(error.message || "Failed to upload menu");
  }

  return res.json();
}

// Updates one menu item from form data.
export async function fetchEditItem(formData) {
  const res = await fetch(
    `${API_URL}/orders/edit_item`,
    {
      method: "POST",
      headers: await authHeader(),
      body: formData,
    });

  if (!res.ok) {
    const error = await res.json();
    console.error("Server error:", error); 
    throw new Error(error.message || "Failed to upload menu");
  }

  return res.json();
}
