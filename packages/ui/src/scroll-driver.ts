/**
 * Runs the effects of styles/scroll.css in browsers without scroll-driven
 * animations. There the CSS leaves each animation paused, and this moves it to
 * the point that matches the scroll position. What to follow, and over which
 * stretch, comes from the same CSS: `--scroll-range` and `--scroll-subject`.
 */

type Effect = {
  animation: CSSAnimation;
  delay: number;
  start: number;
  end: number;
  progress: number;
};

/** The CSS gives every scroll animation one second. */
const DURATION = 1000;
/** Stops just short of the end, where the browser would send events. */
const FINISHED = 0.9999;

const RANGE_PART = /(cover|contain|entry|exit)\s+(calc\([^)]*\)|[\d.]+%)/g;

/** Reads `40%` and sums like `calc(26% + 2 * 5%)` as a fraction. */
function toFraction(value: string) {
  const terms = value.replace(/calc|[()%\s]/g, "").split("+");
  const product = (term: string) =>
    term.split("*").reduce((result, factor) => result * Number(factor), 1);
  return terms.reduce((sum, term) => sum + product(term), 0) / 100;
}

/** Layout position, unaffected by the transforms being animated. */
function pageTop(element: Element) {
  if (!(element instanceof HTMLElement)) {
    return element.getBoundingClientRect().top + scrollY;
  }
  let top = 0;
  let node: Element | null = element;
  while (node instanceof HTMLElement) {
    top += node.offsetTop;
    node = node.offsetParent;
  }
  return top;
}

/** The scroll positions between which each named phase of the CSS runs. */
function phasesOf(subject: Element): Record<string, [number, number]> {
  const top = pageTop(subject);
  const height =
    subject instanceof HTMLElement
      ? subject.offsetHeight
      : subject.getBoundingClientRect().height;
  const enters = top - innerHeight;
  const leaves = top + height;
  const holds = Math.min(top, leaves - innerHeight);
  const releases = Math.max(top, leaves - innerHeight);

  return {
    cover: [enters, leaves],
    contain: [holds, releases],
    entry: [enters, holds],
    exit: [releases, leaves],
  };
}

function readEffects() {
  const phases = new Map<Element, ReturnType<typeof phasesOf>>();
  const effects: Effect[] = [];

  for (const animation of document.getAnimations()) {
    if (!(animation instanceof CSSAnimation)) continue;
    const { target, pseudoElement } = animation.effect as KeyframeEffect;
    if (!target) continue;

    const style = getComputedStyle(target, pseudoElement);
    const range = style.getPropertyValue("--scroll-range");
    const parts = [...range.matchAll(RANGE_PART)];
    if (parts.length !== 2) continue;

    const selector = style.getPropertyValue("--scroll-subject").trim();
    const subject = selector
      ? target.closest(selector.replace(/["']/g, ""))
      : target;
    if (!subject) continue;
    if (!phases.has(subject)) phases.set(subject, phasesOf(subject));

    const [start, end] = parts.map(([, phase, offset]) => {
      const [from, to] = phases.get(subject)![phase!]!;
      return from + (to - from) * toFraction(offset!);
    });
    effects.push({
      animation,
      delay: animation.effect!.getTiming().delay ?? 0,
      start: start!,
      end: end!,
      progress: -1,
    });
  }

  return effects;
}

/** Starts following the scroll position. Returns a function that stops it. */
export function startScrollDriver() {
  let effects: Effect[] = [];
  let outdated = true;
  let frame = 0;

  function update() {
    frame = 0;
    if (outdated) {
      effects = readEffects();
      outdated = false;
    }
    for (const effect of effects) {
      const { animation, delay, start, end } = effect;
      const passed = (scrollY - start) / Math.max(end - start, 1);
      const progress = Math.min(Math.max(passed, 0), FINISHED);
      if (progress === effect.progress) continue;
      effect.progress = progress;
      animation.currentTime = delay + progress * DURATION;
    }
  }

  function schedule() {
    frame ||= requestAnimationFrame(update);
  }

  function refresh() {
    outdated = true;
    schedule();
  }

  /** New content announces itself when its animation is created. */
  function onAnimationStart({ target, pseudoElement }: AnimationEvent) {
    const style = getComputedStyle(target as Element, pseudoElement || null);
    if (style.getPropertyValue("--scroll-range")) refresh();
  }

  const layout = new ResizeObserver(refresh);
  layout.observe(document.body);
  addEventListener("scroll", schedule, { passive: true });
  addEventListener("resize", refresh, { passive: true });
  addEventListener("orientationchange", refresh, { passive: true });
  addEventListener("animationstart", onAnimationStart);
  refresh();

  return () => {
    cancelAnimationFrame(frame);
    layout.disconnect();
    removeEventListener("scroll", schedule);
    removeEventListener("resize", refresh);
    removeEventListener("orientationchange", refresh);
    removeEventListener("animationstart", onAnimationStart);
  };
}
