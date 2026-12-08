import {useState, useEffect, useCallback} from "react"
import { fetchGetRestaurants } from "../api/Restaurant"

export default function useRestaurant(){
    const [restaurants, setRestaurants] = useState([])
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState(null)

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