// jsdom lays nothing out, animates nothing and captures no pointer, so it has neither
// ResizeObserver, getAnimations, AnimationEvent nor pointer capture. What watches for a change of
// size is given an observer that never reports, what waits on an element's animations finds none,
// what hears of one's end is told by the test, and what captures the pointer while it is dragged
// holds nothing. React asks what the document has as it is loaded, so this comes before it.

globalThis.ResizeObserver = class {
  observe() {}
  unobserve() {}
  disconnect() {}
}
Element.prototype.getAnimations = () => []
globalThis.AnimationEvent = class extends Event implements AnimationEvent {
  readonly animationName: string
  readonly elapsedTime: number
  readonly pseudoElement: string
  constructor(type: string, init: AnimationEventInit = {}) {
    super(type, init)
    this.animationName = init.animationName ?? ''
    this.elapsedTime = init.elapsedTime ?? 0
    this.pseudoElement = init.pseudoElement ?? ''
  }
}
Element.prototype.setPointerCapture = () => {}
Element.prototype.releasePointerCapture = () => {}
Element.prototype.hasPointerCapture = () => false
