import { track } from "../lib/track";
import { brand } from "../brand";

export const CLONE_COMMAND = `git clone ${brand.repoUrl}.git`;

export async function copyText(text: string, component = "pixel_weather"): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    track("copy_code", { component });
    return true;
  } catch {
    try {
      const area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      const ok = document.execCommand("copy");
      if (ok) track("copy_code", { component });
      document.body.removeChild(area);
      return ok;
    } catch {
      return false;
    }
  }
}
