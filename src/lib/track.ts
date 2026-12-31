// The site can attach an analytics provider without coupling it to the components.
export function track(
  event: "component_interact",
  properties: {
    component: "hold_button";
    action: "confirm" | "early_release";
  },
) {
  window.dispatchEvent(new CustomEvent(event, { detail: properties }));
}
