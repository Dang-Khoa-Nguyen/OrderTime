// Dialog for creating a restaurant and uploading a menu file for the AI to read.
// React imports
import { useState, useRef, useEffect } from "react";

// Icon imports
import { FiPlus, FiFile, FiX } from "react-icons/fi";

// Hook, login and API imports
import useRestaurant from "../../hooks/useRestaurant";
import { useAuth } from "../../context/AuthContext";
import { fetchAiUsage } from "../../api/Restaurant";

// ===== Components =====
// Form for a new restaurant name and/or a menu file; guests cannot upload files.
export default function AddModal({ onClose, onSave }) {
    const fileInputRef = useRef(null);

    const [uploading, setUploading] = useState(false);
    const [name, setName] = useState("");
    const [selectedFile, setSelectedFile] = useState(null);
    const {isAnonymous} = useAuth();
    // Guests can only create a new restaurant (adding to one needs the AI upload).
    const [restaurantId, setRestaurantId] = useState(isAnonymous ? "0" : "");
    const [usage, setUsage] = useState(null);   // {remaining, limit} once known
    const {restaurants, loading, error} = useRestaurant();
    useEffect(() => {
        if (isAnonymous) return;
        fetchAiUsage().then(setUsage).catch(() => setUsage(null)); // the server enforces the limit anyway
    }, [isAnonymous]);

    const noUploadsLeft = usage?.remaining === 0;
    
    // ===== File handlers =====
    // Remembers the chosen file.
    const handleFileChange = async (e) => {
        const selected = e.target.files?.[0];
        if (!selected) return;
        setSelectedFile(selected);
    }

    // Clears the chosen file.
    const handleRemoveFile = () => {
        setSelectedFile(null);
        if (fileInputRef.current) fileInputRef.current.value = "";
    }

    const isNewRestaurant = restaurantId === "0";

    // ===== Submit handler =====
    // Validates the form, confirms before using an AI credit and passes the data to onSave.
    const handleSubmit = (e) => {
        e.preventDefault();

        // Validate input
        if (!restaurantId) {
            alert("Please select a restaurant.");
            return;
        }
        if (isNewRestaurant && !name.trim()) {
            alert("Please enter a restaurant name.");
            return;
        }
        // A file is optional for a new restaurant, but it's the only thing to submit for an existing one.
        if (!isNewRestaurant && !selectedFile) {
            alert("Please add a menu file for this restaurant.");
            return;
        }
        // Uploading uses one of the limited AI credits, so ask again first.
        if (selectedFile) {
            const left = usage ? `You have ${usage.remaining} of ${usage.limit} AI uploads left.` : "AI uploads are limited.";
            const ok = window.confirm(
                `Upload "${selectedFile.name}" and read it with AI?\n\n${left} This will use one.`
            );
            if (!ok) return;
        }
        const formData = new FormData();
        setUploading(true)
        formData.append("restaurant_id", restaurantId)
        formData.append("name", name.trim());
        if (selectedFile) formData.append("file", selectedFile);
        onSave(formData);
        setUploading(false)
    };

    if (error) {
        return(
            <div>
                it's error
            </div>
        )
    }

  return (
    <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50 text-black">
      <form
        onSubmit={handleSubmit}
        className="bg-white p-6 rounded-xl w-96"
      >
        <h2 className="text-lg font-bold mb-4">Create Menu</h2>

        <div className="flex flex-col">
          <label className="text-xs text-gray-500 font-semibold mb-1">
            Restaurants
          </label>
        
            {loading ? ( <select
            value={restaurantId}
            onChange={(e) => setRestaurantId(e.target.value)}
            className="w-full border p-2 mb-4 bg-gray-300 rounded-lg cursor-not-allowed"
          >
            <option> Loading restaurants... </option>
        </select>) : (
            <select
            value={restaurantId}
            onChange={(e) => setRestaurantId(e.target.value)}
            className="w-full border p-2 mb-4 bg-white rounded-lg"
          >
            <option value="">Select available restaurant</option>
            <option key="0" value="0"> New restaurant </option>
            {!isAnonymous && restaurants.map((res) => (
              <option key={res.id} value={res.id}>
                {res.name}
              </option>
            ))}
          </select>
        )}
          
        </div>
        
                
        <div className={`flex flex-col`}>
          <label className="text-xs text-gray-500 font-semibold mb-1">
          Name (only available for new restaurant)
          </label>
          <input
          type="text"
          value={name}
          disabled={restaurantId !== "0"}
          onChange={(e) => setName(e.target.value)}
          className={`w-full border p-2 mb-4 rounded-lg ${restaurantId==="0" ? "" : "cursor-not-allowed"}`}
          maxLength="100"
          />
        </div>

{isAnonymous ? (
    <p className="text-xs text-gray-600 bg-gray-100 rounded-lg p-3">
        AI menu upload is for signed-up users. Sign up in Settings to use it.
    </p>
) : (
<div className="flex flex-col">
    <label className="text-xs text-gray-500 font-semibold mb-1">
        Menu file {isNewRestaurant ? "(optional)" : "(required for an existing restaurant)"}
    </label>
    <button
        type="button"
        disabled={uploading || noUploadsLeft}
        onClick={() => fileInputRef.current?.click()}
        className="flex items-center px-4 py-2 rounded-lg border border-gray-300 
        hover:bg-gray-100 duration-200 transition text-sm disabled:opacity-40 disabled:cursor-not-allowed"
    >
        <FiPlus /> Add File
    </button>
    {usage && (
        <p className={`text-xs mt-1 ${noUploadsLeft ? "text-rose-600" : "text-gray-500"}`}>
            {noUploadsLeft
                ? "You have used all your AI uploads. You can still add items by hand."
                : `${usage.remaining} of ${usage.limit} AI uploads left`}
        </p>
    )}
    <input
        ref={fileInputRef}
        type="file"
        accept=".csv, .pdf, .png, .jpg"
        className="hidden"
        onChange={handleFileChange}
    />

    {/* Show selected file info */}
    {selectedFile && (
        <div className="mt-2 flex items-center gap-2 p-2 border rounded-lg bg-gray-50">
            {/* Image preview */}
            {selectedFile.type.startsWith("image/") ? (
                <img
                    src={URL.createObjectURL(selectedFile)}
                    alt="preview"
                    className="w-10 h-10 object-cover rounded"
                />
            ) : (
                <FiFile className="text-gray-400 text-xl" />
            )}

            {/* File name + size */}
            <div className="flex flex-col overflow-hidden">
                <span className="text-sm font-medium text-gray-700 truncate">
                    {selectedFile.name}
                </span>
                <span className="text-xs text-gray-400">
                    {(selectedFile.size / 1024).toFixed(1)} KB
                </span>
            </div>

            {/* Remove button */}
            <button
                type="button"
                onClick={handleRemoveFile}
                className="ml-auto text-gray-400 hover:text-rose-500"
            >
                <FiX />
            </button>
        </div>
    )}
</div>
)}

        <div className="flex justify-end gap-3 mt-5">
            <button type="button" 
            className="bg-rose-500 text-white 
                hover:bg-rose-600 px-3 py-3 rounded-lg" 
            onClick={onClose}>
                Cancel
            </button>
          <button type="submit" 
          className="text-blue-600 font-bold border border-blue-600 px-5 
          py-3 rounded-lg hover:bg-blue-600 hover:text-white duration-500 transition">
            Save
        </button>
        </div>
      </form>
    </div>
  );
}