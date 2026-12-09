// =========================================================================
// PROPERTY AVAILABILITY CONTROL PANEL
// =========================================================================
// HOW TO UPDATE:
//   Set  available: true   --> Shows green dot ("Available Now") & appears in the inquiry dropdown
//   Set  available: false  --> Shows red dot ("Occupied") & hides from the inquiry dropdown
//
// First Floor & 2nd Floor main cards on the homepage automatically calculate
// how many units are left (e.g., "2 Units Left" or "Occupied")!
// =========================================================================

const UNITS = {
  // First Floor Units
  "first-room-a":  { available: true, label: "First Floor — Single Room A" },
  "first-room-b":  { available: false, label: "First Floor — Single Room B" },
  "first-1bhk":    { available: false, label: "First Floor — Independent 1BHK Flat" },

  // 2nd Floor Units
  "second-room-a": { available: true, label: "2nd Floor — Single Room A" },
  "second-room-b": { available: false, label: "2nd Floor — Single Room B" },
  "second-1bhk":   { available: false, label: "2nd Floor — Independent 1BHK Flat" },

  // Garden Exterior Storage
  "godown":        { available: false, label: "Godown / Garden Storage" }
};

// --- Automatic Summary Helper (No need to edit below this line) ---
function summarizeFloor(keys) {
  const openCount = keys.filter((k) => UNITS[k] && UNITS[k].available).length;
  if (openCount === keys.length) return { status: "available", label: "All Units Available" };
  if (openCount > 0)            return { status: "limited",   label: `${openCount} Unit${openCount > 1 ? "s" : ""} Left` };
  return                               { status: "occupied",  label: "Occupied" };
}

window.PROPERTY_AVAILABILITY = Object.fromEntries(
  Object.entries(UNITS).map(([key, val]) => [
    key,
    val.available
      ? { status: "available", label: "Available Now", optionLabel: val.label }
      : { status: "occupied",  label: "Occupied",      optionLabel: val.label }
  ])
);

window.PROPERTY_AVAILABILITY["first"]  = summarizeFloor(["first-room-a", "first-room-b", "first-1bhk"]);
window.PROPERTY_AVAILABILITY["second"] = summarizeFloor(["second-room-a", "second-room-b", "second-1bhk"]);