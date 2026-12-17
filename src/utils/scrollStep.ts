import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Observer } from 'gsap/Observer';

gsap.registerPlugin(ScrollTrigger, Observer);

interface LenisLike {
  scrollTo: (
    target: string | number | HTMLElement,
    options?: { immediate?: boolean; force?: boolean; duration?: number }
  ) => void;
  stop: () => void;
  start: () => void;
  isStopped?: boolean;
}

const KEY_DIRS: Record<string, number> = {
  ArrowDown: 1,
  PageDown: 1,
  ' ': 1,
  ArrowUp: -1,
  PageUp: -1,
};

const HURRY_MULTIPLIER = 1.8;
const MAX_HURRY_SCALE = 3;

export interface ScrollStepOptions {
  start?: string;
  reverseTimescale?: number;
  holdStart?: boolean;
  manual?: boolean;
  ignore?: string | Element | Element[] | null;
  onRelease?: () => void;
  onLock?: (step: number) => void;
  onBeat?: (index: number, dir: number) => void;
  onSync?: (step: number) => void;
  onArrive?: (step: number) => void;
}

function whenRevealed(cb: () => void) {
  if (!document.documentElement.classList.contains('is-loading')) {
    cb();
    return;
  }
  const onDone = () => {
    window.removeEventListener('loader:finished', onDone);
    cb();
  };
  window.addEventListener('loader:finished', onDone, { once: true });
}

function getLenis(): LenisLike | undefined {
  return (window as unknown as { lenis?: LenisLike }).lenis;
}

/**
 * Matches motiveone.com/about-us ScrollStep controller (chunk 3939):
 * locks smooth scroll at the trigger section, advances discrete timelines on wheel/touch/keys,
 * hurries on repeated wheel input, releases smoothly afterward, and re-locks on scroll back.
 */
export class ScrollStep {
  static holder: ScrollStep | null = null;
  static instances = new Set<ScrollStep>();
  static travelling = false;

  trigger: HTMLElement;
  timelines: gsap.core.Timeline[];
  step = 0;
  busy = false;
  running: { tl: gsap.core.Timeline; dir: number; base: number } | null = null;
  hurried = false;
  locked = false;
  armed = false;
  justReleased = false;
  fromBelow = false;
  spent = false;

  start: string;
  reverseTimescale: number;
  holdStart: boolean;
  manual: boolean;
  ignore: string | Element | Element[] | null;
  onRelease?: () => void;
  onLock?: (step: number) => void;
  onBeat?: (index: number, dir: number) => void;
  onSync?: (step: number) => void;
  onArrive?: (step: number) => void;

  st: ScrollTrigger | null = null;
  observer: Observer | null = null;
  releaseTimer: gsap.core.Tween | null = null;
  cooldown: gsap.core.Tween | null = null;
  jumpTl: gsap.core.Timeline | null = null;
  isReduced: boolean;

  constructor(trigger: HTMLElement, timelines: gsap.core.Timeline[] = [], options: ScrollStepOptions = {}) {
    ScrollStep.instances.add(this);
    this.trigger = trigger;
    this.timelines = timelines;
    this.start = options.start ?? 'top top';
    this.reverseTimescale = options.reverseTimescale ?? 1;
    this.holdStart = options.holdStart ?? false;
    this.manual = options.manual ?? false;
    this.ignore = options.ignore ?? null;
    this.onRelease = options.onRelease;
    this.onLock = options.onLock;
    this.onBeat = options.onBeat;
    this.onSync = options.onSync;
    this.onArrive = options.onArrive;
    this.isReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    window.addEventListener('transition:start', this.onTransitionStart);
    this.defineScrollTrigger();
  }

  static travel(fn: () => Promise<unknown> | unknown): Promise<void> {
    ScrollStep.travelling = true;
    ScrollStep.instances.forEach((inst) => inst.standDown());
    getLenis()?.start();
    return Promise.race([
      Promise.resolve(fn()),
      new Promise<void>((resolve) => window.setTimeout(resolve, 2500)),
    ]).then(() => {
      if (document.documentElement.classList.contains('is-transitioning')) {
        ScrollStep.travelling = false;
        return;
      }
      ScrollStep.instances.forEach((inst) => inst.standUp());
      ScrollStep.travelling = false;
      window.dispatchEvent(new CustomEvent('page:travelled'));
    });
  }

  private onTransitionStart = () => {
    this.disarm();
  };

  private onKey = (e: KeyboardEvent) => {
    const dir = KEY_DIRS[e.key];
    if (!dir) return;
    e.preventDefault();
    this.hurried = false;
    this.advance(dir);
  };

  private onSpentScroll = () => {
    if (!this.worthFreezing()) {
      this.unspend();
    }
  };

  disarm() {
    this.armed = false;
    if (this.observer) {
      this.observer.kill();
      this.observer = null;
    }
    window.removeEventListener('keydown', this.onKey);
    if (ScrollStep.holder === this) {
      ScrollStep.holder = null;
    }
  }

  standDown() {
    this.disarm();
    this.locked = false;
    this.busy = false;
    this.running = null;
  }

  standUp() {
    this.unspend();
    this.justReleased = false;
    if (this.releaseTimer) {
      this.releaseTimer.kill();
      this.releaseTimer = null;
    }
    if (this.manual || !this.st) {
      this.armed = true;
      return;
    }
    if (this.isReduced) return;

    const pastTop = this.st.progress > 0;
    const targetStep = pastTop ? this.timelines.length : 0;
    if (targetStep !== this.step) {
      this.sync(targetStep);
    }
    this.fromBelow = pastTop;
    this.armed = true;
    if (!ScrollStep.holder && !pastTop && this.worthFreezing()) {
      this.lock(0);
    }
  }

  private defineScrollTrigger() {
    if (this.manual) {
      this.armed = true;
      return;
    }

    if (this.isReduced) {
      this.st = ScrollTrigger.create({
        trigger: this.trigger,
        start: 'top 70%',
        once: true,
        onEnter: () => this.sync(this.timelines.length),
        onLeave: () => this.release(),
      });
      return;
    }

    this.st = ScrollTrigger.create({
      trigger: this.trigger,
      start: this.start,
      invalidateOnRefresh: true,
      onEnter: () => this.lock(0),
      onLeave: () => {
        if (this.step < this.timelines.length) {
          this.sync(this.timelines.length);
        }
        this.release();
        this.unspend();
      },
      onEnterBack: () => {
        this.fromBelow = true;
      },
      onLeaveBack: () => {
        this.unspend();
        if (this.fromBelow || this.step > 0) {
          this.lock(this.timelines.length);
        }
      },
    });

    this.syncToScroll();
    this.armed = true;
  }

  private syncToScroll() {
    if (!this.st || this.st.progress <= 0) return;
    this.sync(this.timelines.length);
    this.fromBelow = true;
  }

  settle(step: number) {
    if (step > 0) {
      this.timelines.forEach((tl) => tl.progress(1, true));
    } else {
      for (let i = this.timelines.length - 1; i >= 0; i--) {
        this.timelines[i].pause(0);
      }
    }
    this.step = step;
  }

  sync(step: number) {
    this.settle(step);
    this.onSync?.(step);
  }

  lock(targetStep: number) {
    if (!this.armed || this.locked || this.justReleased || this.spent) return;
    if (!this.worthFreezing()) return;

    if (targetStep !== this.step) {
      this.sync(targetStep);
    }

    this.locked = true;
    this.step = targetStep;
    this.busy = false;
    this.running = null;

    const lenis = getLenis();
    if (lenis) {
      lenis.scrollTo(this.trigger, { immediate: true, force: true });
      lenis.stop();
    }

    whenRevealed(() => {
      if (this.locked && !this.observer) {
        this.observer = Observer.create({
          target: window,
          type: 'wheel,touch',
          wheelSpeed: -1,
          tolerance: 10,
          preventDefault: true,
          ignore: this.ignore ?? undefined,
          onUp: () => this.advance(1),
          onDown: () => this.advance(-1),
          onStop: () => {
            this.hurried = false;
          },
        });
        window.addEventListener('keydown', this.onKey);
      }
    });

    ScrollStep.holder = this;
    this.onLock?.(this.step);
  }

  worthFreezing(): boolean {
    const rect = this.trigger.getBoundingClientRect();
    const vh = window.innerHeight;
    return Math.min(rect.bottom, vh) - Math.max(rect.top, 0) >= 0.6 * Math.min(vh, rect.height);
  }

  release() {
    this.fromBelow = false;
    if (!this.locked) return;

    if (ScrollStep.holder === this) {
      ScrollStep.holder = null;
    }
    this.locked = false;
    this.busy = false;
    this.running = null;
    this.spent = true;
    window.addEventListener('scroll', this.onSpentScroll, { passive: true });

    if (this.observer) {
      this.observer.kill();
      this.observer = null;
    }
    window.removeEventListener('keydown', this.onKey);

    getLenis()?.start();
    this.justReleased = true;
    if (this.releaseTimer) {
      this.releaseTimer.kill();
    }
    this.releaseTimer = gsap.delayedCall(0.15, () => {
      this.justReleased = false;
    });
    this.onRelease?.();
  }

  unspend() {
    if (!this.spent) return;
    this.spent = false;
    window.removeEventListener('scroll', this.onSpentScroll);
  }

  advance(dir: number) {
    if (!this.locked) return;
    if (this.busy) {
      this.hurry(dir);
      return;
    }
    this.hurried = true;
    if (dir < 0 && this.step === 0 && this.holdStart) return;
    if ((dir > 0 && this.step === this.timelines.length) || (dir < 0 && this.step === 0)) {
      this.release();
      return;
    }

    const idx = dir > 0 ? this.step : this.step - 1;
    this.beat(this.timelines[idx], dir, idx);
    this.step += dir;
  }

  private beat(tl: gsap.core.Timeline, dir: number, idx: number) {
    this.busy = true;
    this.onBeat?.(idx, dir);
    const base = dir > 0 ? 1 : this.reverseTimescale;
    this.running = { tl, dir, base };
    if (dir > 0) {
      tl.timeScale(base)
        .play()
        .then(() => this.onAnimBeat());
    } else {
      tl.timeScale(base)
        .reverse()
        .then(() => this.onAnimBeat());
    }
  }

  private hurry(dir: number) {
    if (this.hurried || !this.running) return;
    if (this.running.dir < 0 || dir !== this.running.dir) return;
    this.hurried = true;
    this.running.tl.timeScale(Math.min(this.running.base * MAX_HURRY_SCALE, this.running.tl.timeScale() * HURRY_MULTIPLIER));
  }

  private onAnimBeat() {
    if (this.cooldown) {
      this.cooldown.kill();
    }
    this.cooldown = gsap.delayedCall(0.2, () => {
      this.busy = false;
      this.running = null;
      this.onArrive?.(this.step);
    });
  }

  kill() {
    ScrollStep.instances.delete(this);
    this.release();
    this.unspend();
    window.removeEventListener('transition:start', this.onTransitionStart);
    if (ScrollStep.holder === this) {
      ScrollStep.holder = null;
    }
    this.releaseTimer?.kill();
    this.cooldown?.kill();
    this.jumpTl?.kill();
    this.st?.kill();
    this.releaseTimer = null;
    this.cooldown = null;
    this.jumpTl = null;
    this.st = null;
    this.timelines = [];
    this.step = 0;
    this.busy = false;
    this.running = null;
    this.armed = false;
    this.justReleased = false;
    this.fromBelow = false;
    this.spent = false;
    getLenis()?.start();
  }
}
