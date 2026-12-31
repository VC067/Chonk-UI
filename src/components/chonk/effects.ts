export function spring(x = 0) {
  return {
    x,
    v: 0,
    step(target: number, k: number, c: number, dt: number) {
      this.v += (k * (target - this.x) - c * this.v) * dt;
      this.x += this.v * dt;
      if (Math.abs(this.v) + Math.abs(target - this.x) < 0.0001) this.jump(target);
    },
    jump(value: number) {
      this.x = value;
      this.v = 0;
    },
  };
}

export function letters(group: SVGGElement, visible: boolean) {
  const glyphs = [...group.querySelectorAll("text")];
  const widths = glyphs.map((el) => (el.textContent === "\u00a0" ? 5.5 : el.getComputedTextLength()));
  const width = widths.reduce((a, b) => a + b, 0);
  const scale = Math.min(1, 132 / Math.max(1, width));
  let cursor = -width / 2;
  const items = glyphs.map((el, i) => {
    const x = (cursor + widths[i] / 2) * scale;
    cursor += widths[i];
    return { el, x, size: spring(+visible), previous: -1 };
  });
  let at = visible ? -Infinity : Infinity;
  return {
    show(time: number) {
      at = time;
    },
    step(now: number, dt: number, reduced: boolean) {
      items.forEach(({ size }, i) => {
        const show = now >= at + (reduced ? 0 : i * 40);
        if (reduced) size.jump(+show);
        else size.step(+show, show ? 520 : 1100, show ? 22 : 64, dt);
      });
    },
    paint() {
      for (const item of items) {
        const size = Math.max(0, item.size.x);
        if (item.previous === size) continue;
        item.previous = size;
        item.el.setAttribute("transform", `translate(${item.x} ${61 + 12 * (1 - size)}) scale(${scale * size})`);
      }
    },
  };
}

export function confetti(group: SVGGElement) {
  const pieces = [...group.querySelectorAll("rect")].map((el, i) => {
    const angle = ((i + 0.23 * Math.sin(i * 7)) * Math.PI) / 7;
    return {
      el,
      dx: Math.cos(angle),
      dy: Math.sin(angle),
      life: 420 + ((i * 157) % 391),
      distance: 34 + ((i * 23) % 38),
      angle,
    };
  });
  return (age: number) => {
    group.style.display = age >= 810 ? "none" : "";
    if (age >= 810) return;
    pieces.forEach(({ el, dx, dy, life, distance, angle }, i) => {
      const u = Math.min(1, age / life);
      const radius = 98 + distance * (1 - (1 - u) ** 3);
      const a = (angle * 180) / Math.PI + (i % 2 ? 1 : -1) * u * 70;
      el.setAttribute(
        "transform",
        `translate(${dx * radius} ${dy * radius + u * u * 33}) rotate(${a}) scale(${(1 - u ** 3) * (1.6 - u)} ${1 - u ** 3})`,
      );
    });
  };
}

// Created only from a user gesture when sound is enabled.
export function soundEffects() {
  let context: AudioContext | undefined;
  let active: GainNode | undefined;
  let source: OscillatorNode | undefined;
  function stop() {
    if (!active || !context) return;
    active.gain.cancelScheduledValues(context.currentTime);
    active.gain.setTargetAtTime(0, context.currentTime, 0.008);
    source?.stop(context.currentTime + 0.04);
    active = undefined;
  }
  return {
    stop,
    play(kind: "hold" | "cancel" | "pop", duration: number) {
      stop();
      if (!window.AudioContext) return;
      try {
        context ??= new AudioContext();
      } catch {
        return;
      }
      void context.resume().catch(() => {});
      const now = context.currentTime;
      const osc = context.createOscillator(),
        gain = context.createGain();
      active = gain;
      source = osc;
      const [start, end, length] =
        kind === "hold" ? [300, 880, duration / 1000] : kind === "pop" ? [940, 170, 0.105] : [155, 47, 0.29];
      osc.type = kind === "cancel" ? "triangle" : "sine";
      osc.frequency.setValueAtTime(start, now);
      osc.frequency.exponentialRampToValueAtTime(end, now + length);
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(kind === "hold" ? 0.025 : 0.08, now + Math.min(0.01, length / 2));
      gain.gain.exponentialRampToValueAtTime(0.0001, now + length);
      osc.connect(gain).connect(context.destination);
      osc.start(now);
      osc.stop(now + length);
    },
    dispose() {
      void context?.close();
    },
  };
}
