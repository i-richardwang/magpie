// jsdom lays nothing out and animates nothing, so it has neither ResizeObserver nor
// getAnimations. What watches for a change of size is given an observer that never reports,
// and what waits on an element's animations finds none.
globalThis.ResizeObserver = class {
  observe() {}
  unobserve() {}
  disconnect() {}
}
Element.prototype.getAnimations = () => []
