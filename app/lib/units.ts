type UnitDef = { label: string; factor: number };
export const units: Record<string, Record<string, UnitDef>> = {
  length: { mm: { label: "mm", factor: 0.001 }, cm: { label: "cm", factor: 0.01 }, m: { label: "m", factor: 1 }, km: { label: "km", factor: 1000 }, inch: { label: "in", factor: 0.0254 }, ft: { label: "ft", factor: 0.3048 }, mile: { label: "mi", factor: 1609.344 } },
  mass: { mg: { label: "mg", factor: 0.000001 }, g: { label: "g", factor: 0.001 }, kg: { label: "kg", factor: 1 }, oz: { label: "oz", factor: 0.028349523125 }, lb: { label: "lb", factor: 0.45359237 } },
  volume: { ml: { label: "mL", factor: 0.001 }, l: { label: "L", factor: 1 }, tsp: { label: "tsp", factor: 0.00492892159375 }, tbsp: { label: "tbsp", factor: 0.01478676478125 }, cup: { label: "cup", factor: 0.2365882365 }, gal: { label: "US gal", factor: 3.785411784 } },
  data: { B: { label: "B", factor: 1 }, kB: { label: "kB", factor: 1000 }, MB: { label: "MB", factor: 1e6 }, GB: { label: "GB", factor: 1e9 }, KiB: { label: "KiB", factor: 1024 }, MiB: { label: "MiB", factor: 1048576 }, GiB: { label: "GiB", factor: 1073741824 }, TB: { label: "TB", factor: 1e12 } },
  temperature: { C: { label: "°C", factor: 1 }, F: { label: "°F", factor: 1 }, K: { label: "K", factor: 1 } },
};
function convertTemperature(value: number, from: string, to: string) {
  const celsius = from === "C" ? value : from === "F" ? (value - 32) * 5 / 9 : value - 273.15;
  return to === "C" ? celsius : to === "F" ? celsius * 9 / 5 + 32 : celsius + 273.15;
}

export function convertUnits(value: number, category: string, from: string, to: string) {
  return category === "temperature" ? convertTemperature(value, from, to) : value * units[category][from].factor / units[category][to].factor;
}
