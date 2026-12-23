
function SplitSelector({ value, onChange }) {
  return (
    <div className="space-y-2">
      <label
        htmlFor="splitType"
        className="block text-sm font-medium text-gray-700"
      >
        Split Type
      </label>

      <select
        id="splitType"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm text-gray-900 outline-none transition-all focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
      >
        <option value="equal">Equal Split</option>
        <option value="exact">Exact Split</option>
        <option value="percentage">Percentage Split</option>
      </select>

      <p className="text-xs text-gray-500">
        Choose how the expense amount should be divided among members.
      </p>
    </div>
  );
}

export default SplitSelector;
