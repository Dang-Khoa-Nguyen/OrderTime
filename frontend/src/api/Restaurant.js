import { supabase } from "../lib/supabaseClient";

// The URL link
const API_URL = process.env.REACT_APP_API_URL;

/* Returns the Authorization header carrying the logged-in user's access token,
   so the backend can identify the user. Empty object if not logged in. */
async function authHeader() {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  return token ? { Authorization: `Bearer ${token}` } : {};
}

/* This fetch GET the all restaurant with detail information. */
export async function fetchGetRestaurants() {
  // Send get request to backend to get all text
  const res = await fetch(
    `${API_URL}/orders/get_restaurants`,
    { headers: await authHeader() }
  );

  // Verify the response
  if (!res.ok) {
    throw new Error("Failed to fetch text");
  }

  // Return the json of the response
  return res.json();
}

/* This fetch GET the all restaurant with detail information. */
export async function fetchOrders(payload) {
  // Send get request to backend to get all text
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
  
  // Return the json of the response
  return data;
}

/* How many AI menu uploads the user has left: {allowed, remaining, limit}. */
export async function fetchAiUsage() {
  const res = await fetch(`${API_URL}/orders/ai_usage`, { headers: await authHeader() });
  if (!res.ok) throw new Error("Failed to check AI uploads");
  return res.json();
}

/* This fetch GET a random order's text and answers (no audio).
   minItems/maxItems set how many different dishes the customer orders. */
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

/* This fetch GET the items of the specific restaurant */
export async function fetchRestaurantMenu(restaurantId) {
  // Send get request to backend to get all text
  const res = await fetch(
    `${API_URL}/orders/get_items/${restaurantId}`,
    {
      method: "GET",
      headers: await authHeader(),
    });

  // Verify the response
  if (!res.ok) {
    const error = await res.json();
    console.error("Server error:", error); 
    throw new Error(error.message || "Failed to upload menu");
  }

  // Return the json of the response
  return res.json();
}

/* This fetch POST the user input and result to check the percentage correct. */
export async function fetchCheckAnswer(answer, result) {
  // Send get request to backend to get all text
  const res = await fetch(
    `${API_URL}/orders/check_answer`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json", ...(await authHeader()) },
      body: JSON.stringify({ answer, result })
    });

  // Verify the response
  if (!res.ok) {
    const error = await res.json();
    console.error("Server error:", error); 
    throw new Error(error.message || "Failed to submit answer");
  }

  // Return the json of the response
  return res.json();
}

/* This fetch GET the all restaurant with detail information. */
export async function fetchUploadMenu(formData,restaurantId) {
  // Send get request to backend to get all text
  const res = await fetch(
    `${API_URL}/orders/${restaurantId}`,
    {
      method: "POST",
      headers: await authHeader(),
      body: formData,
    });

  // Verify the response
  if (!res.ok) {
    const error = await res.json().catch(() => ({}));
    console.error("Server error:", error);
    throw new Error(error.error || error.message || "Failed to upload menu");
  }

  // Return the json of the response
  return res.json();
}

/* This function deletes the specific restaurant with its items. */
export async function fetchDeleteRestaurant(restaurantId) {
  // Send get request to backend to get all text
  const res = await fetch(
    `${API_URL}/orders/${restaurantId}`,
    {
      method: "DELETE",
      headers: await authHeader(),
    });

  // Verify the response
  if (!res.ok) {
    const error = await res.json();
    console.error("Server error:", error); 
    throw new Error(error.message || "Failed to upload menu");
  }

  // Return the json of the response
  return res.json();
}

/* This function deletes the specific item. */
export async function fetchDeleteItem(itemId) {
  // Send get request to backend to get all text
  const res = await fetch(
    `${API_URL}/orders/delete_item/${itemId}`,
    {
      method: "DELETE",
      headers: await authHeader(),
    });

  // Verify the response
  if (!res.ok) {
    const error = await res.json();
    console.error("Server error:", error); 
    throw new Error(error.message || "Failed to upload menu");
  }

  // Return the json of the response
  return res.json();
}

/* This function deletes the specific restaurant with its items. */
export async function fetchAddItem(formData) {
  // Send get request to backend to get all text
  const res = await fetch(
    `${API_URL}/orders/add_item`,
    {
      method: "POST",
      headers: await authHeader(),
      body: formData
    });

  // Verify the response
  if (!res.ok) {
    const error = await res.json();
    console.error("Server error:", error); 
    throw new Error(error.message || "Failed to upload menu");
  }

  // Return the json of the response
  return res.json();
}

/* This fetch update the information of the specific item */
export async function fetchEditItem(formData) {
  // Send get request to backend to get all text
  const res = await fetch(
    `${API_URL}/orders/edit_item`,
    {
      method: "POST",
      headers: await authHeader(),
      body: formData,
    });

  // Verify the response
  if (!res.ok) {
    const error = await res.json();
    console.error("Server error:", error); 
    throw new Error(error.message || "Failed to upload menu");
  }

  // Return the json of the response
  return res.json();
}
