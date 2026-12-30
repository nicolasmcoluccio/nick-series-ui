import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

afterEach(cleanup);

// jsdom no implementa matchMedia y el Offcanvas de react-bootstrap lo necesita.
window.matchMedia = (query) => ({
  onchange: null,
  dispatchEvent: () => false,
  matches: false,
  media: query,
  addEventListener: () => {},
  removeEventListener: () => {},
  addListener: () => {},
  removeListener: () => {},
});
