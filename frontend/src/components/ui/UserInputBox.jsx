// Single answer text field. Not used by any page at the moment.
// ===== Components =====
// Controlled input that passes changes and key presses to its parent.
export default function UserInputBox({ value, onChange, onKeyDown }) {
  return (
    <div className="flex-1">
      <input
        className="w-full h-10 text-xs rounded-lg px-3 border border-gray-600 bg-gray-200 text-gray-600 placeholder:text-xs"
        placeholder="Input your answer, no peaking :>"
        type="text"
        value={value}
        onChange={onChange}
        onKeyDown={onKeyDown}
      />
    </div>
  )
}