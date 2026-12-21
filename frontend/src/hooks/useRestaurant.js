// Hook that loads the list of restaurants and can reload it.
// React imports
import {useState, useEffect, useCallback} from "react"

// API imports
import { fetchGetRestaurants } from "../api/Restaurant"

// ===== Hooks =====
// Returns restaurants with loading and error state, plus reload().
export default function useRestaurant(){
    const [restaurants, setRestaurants] = useState([])
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState(null)

    // Fetches the list again and records any error.
    const reload = useCallback(async () => {
        try {
            setLoading(true)
            const data = await fetchGetRestaurants();
            setRestaurants(data ?? []);
            setError(null);
        } catch(e) {
            setError(e);
        } finally {
            setLoading(false);
        }
    }, [])

    useEffect(() => {
        reload();
    }, [reload])

    return {restaurants, loading, error, reload}
}