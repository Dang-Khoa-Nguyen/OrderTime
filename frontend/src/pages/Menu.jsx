// The Menu page: view, add, edit and delete a restaurant's items.
// React imports
import { useState, useEffect } from "react";

// API and data imports
import { fetchDeleteRestaurant, fetchRestaurantMenu, fetchAddItem, fetchDeleteItem, fetchEditItem } from "../api/Restaurant";
import useRestaurant from "../hooks/useRestaurant"
import { CATEGORY_LABELS, categoryBadgeStyle, isCategoryType } from "../constants/categoryType";

// Component imports
import MenuLoader from "../components/loader/MenuLoader";
import AddItem from "../components/common/AddItem";
import AddItemModel from "../components/models/AddItemModel";
import EditItemModel from "../components/models/EditItemModel";
import RestaurantController from "../components/controllers/RestaurantController";

// Icon imports
import { MdDelete } from "react-icons/md";
import { MdModeEdit } from "react-icons/md";
import { FaStore } from "react-icons/fa";


// ===== Page =====
// Menu page: choose a restaurant and manage its items.
export default function Menu() {
  const [items, setItems] = useState([])
  const [restaurantId, setRestaurantId] = useState(0)
  const {restaurants, loading, error, reload} = useRestaurant();
  const [openCreate, setOpenCreate] = useState(false);
  const [editItem, setEditItem] = useState(null) 
  // ===== Handlers =====
  // Deletes the selected restaurant after the user confirms.
  const handleDelete = async () => {
    if (restaurantId === 0) {
      alert("Select a restaurant first.")
      return
    }
    const name = restaurants.find(r => r.id === restaurantId)?.name ?? "this restaurant"
    if (!window.confirm(`Delete "${name}" and all its menu items?\n\nThis cannot be undone.`)) return

    try {
      const data = await fetchDeleteRestaurant(restaurantId)
      if (!data.success) {
        alert("This restaurant can't be deleted. Default menus are read only.")
        return
      }
      setRestaurantId(0)
      reload()
    } catch (e) {
      alert(e.message)
    }
  }

  // Adds an item, then reloads the list.
  const handleAdd = async (formData) => {
      const data = await fetchAddItem(formData);
      if (data.success) {
        fetchRestaurantMenu(restaurantId).then(data => setItems(data))
        setOpenCreate(false);
    }
  }
  
  // Deletes an item, then reloads the list.
  const handleDeleteItem = async (itemId) => {
    const data = await fetchDeleteItem(itemId)
    if (data.success) {
      fetchRestaurantMenu(restaurantId).then(data => setItems(data))
    }
  }
  
  // Saves an edited item, then reloads the list.
  const handleEdit = async (formData) => {
    const data = await fetchEditItem(formData)
    if (data.success) {
      fetchRestaurantMenu(restaurantId).then(data => setItems(data))
      setEditItem(null)  
    }
  }

  useEffect(() => {
      if (restaurantId === 0) {
        setItems([])
        return
      }
      fetchRestaurantMenu(restaurantId).then(data => setItems(data))
  }, [restaurantId])

  if (error) {
        return (<div> It's error </div>)
  }
  if (loading) return <MenuLoader/>


  return (
    <div className="p-6 w-5/6 mx-auto">
      <h2 className="flex items-center justify-center h-20 font-grotesk text-center mb-4 text-3xl font-manrope text-white -mt-3">Menu Restaurants </h2>

      <div className="flex justify-between items-center">
        <div className="flex gap-5 pb-3">
          {loading ? (
          <select
            disabled
            className="mb-4 px-3 py-2 bg-gray-100 border border-gray-200
            rounded-xl text-sm text-gray-400 appearance-none cursor-not-allowed opacity-60"
            >
              <option>Loading...</option>
            </select>) : (
              <select 
                value={restaurantId}
                onChange={(e) => setRestaurantId(parseInt(e.target.value))}
                className="pl-3 pr-9 py-2 rounded-md bg-gray-800 text-white 
                border border-gray-200 focus:outline-none text-sm">
                  <option key={0} value={0} className="h-8"> Select restaurant </option>
                  {restaurants.map((res) => (
                      <option key={res.id} value={res.id}>{res.name}</option>
                  ))}
              </select>
            )}

            <RestaurantController handleDelete={handleDelete} onCreated={reload}/>
        </div>

        <AddItem setOpenCreate={setOpenCreate}/>

         {openCreate && (
            <AddItemModel
                onClose={() => setOpenCreate(false)}
                onSave={handleAdd}
                defaultRestaurantId={restaurantId}
            />)
          } 
      </div>
        <div className="overflow-x-auto rounded-lg border border-yellow-500">
        <table className="w-full text-sm text-left text-white">

          <thead className="bg-yellow-500 text-gray-900 uppercase text-xs">
            <tr>
              <th className="px-6 py-3 w-1/2">Item Name</th>
              <th className="px-6 py-3 w-24">Price</th>
              <th className="px-6 py-3 w-28">Category</th>
              <th className="px-6 py-3 w-32"> Actions </th>
            </tr>
          </thead>
          {restaurantId !==0 && (
             <tbody>
            {items.map((item, i) => (
              <tr
                key={i}
                className={`border-b border-gray-700 hover:bg-gray-700 transition-colors ${
                  i % 2 === 0 ? "bg-gray-900" : "bg-gray-800"
                }`}
              >
                <td className="px-6 py-3">{item.name}</td>
                <td className="px-6 py-3">${Number(item.price).toFixed(2)}</td>
                <td className="px-6 py-3">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${categoryBadgeStyle(item.category_type ?? "")}`}>
                    {isCategoryType(item.category_type ?? "") ? CATEGORY_LABELS[item.category_type] : "None"}
                  </span>
                </td>
                <td className="px-6 py-3 gap-3 flex">
                  <button 
                  className="text-blue-500 text-lg"
                  onClick={() => setEditItem(item)} > <MdModeEdit/> </button>
                  <button className="text-red-500 text-lg" 
                  onClick={() => handleDeleteItem(item.id)}> <MdDelete/> </button>
                </td>
              </tr>
            ))}
          </tbody>
          ) }
        </table>
        {editItem && (
          <EditItemModel
            item={editItem}
            onClose={() => setEditItem(null)}
            onSave={handleEdit}
          />
        )}
      </div>

      {restaurantId===0 && (
        <div className="w-full h-48 flex flex-col items-center justify-center text-white gap-3">
          <FaStore className="text-3xl"/>
          <p> Select the restaurant above to view its menu </p>
        </div>
      )} 
    </div>
  );
}