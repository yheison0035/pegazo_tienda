import { formatText } from "./textFormat";

/** "hidrolavadora-portátil" → "Hidrolavadora Portátil" (respeta tildes y ñ). */
export function unslugify(text) {
  if (!text) return "";
  return formatText(text.replace(/-/g, " "), "capitalize");
}
