/**
 * The quality governor. Picks a starting tier from what the device says about itself, then watches real
 * frame pacing during transitions and steps down (never up within a session, to avoid oscillation) when
 * frames are consistently late. A tier changes three things:
 *   - the canvas resolution cap (device pixels per CSS pixel),
 *   - the ambient-life frame rate,
 *   - `data-quality` on the stage root, which CSS uses to drop expensive effects (backdrop blur, soft shadows).
 */
export type Tier = 0 | 1 | 2;
export const TIER_NAMES = ['low', 'medium', 'high'] as const;

interface NavigatorHints {
  hardwareConcurrency?: number;
  deviceMemory?: number;
  connection?: { saveData?: boolean };
}

export interface QualityOptions {
  /** Force a tier ('low' | 'medium' | 'high'), e.g. from `?quality=` or a user setting. */
  force?: string | null;
  onChange?: (tier: Tier) => void;
}

export class Quality {
  tier: Tier;
  private ewma = 16.7;
  private late = 0;
  private samples = 0;
  private last = 0;

  constructor(private readonly opts: QualityOptions = {}) {
    const forced = TIER_NAMES.indexOf((opts.force || '') as (typeof TIER_NAMES)[number]);
    this.tier = forced >= 0 ? (forced as Tier) : Quality.guess();
  }

  /** Starting tier from device hints (all optional; Safari and Firefox expose few of them). */
  static guess(): Tier {
    const n = (typeof navigator !== 'undefined' ? navigator : {}) as NavigatorHints;
    const cores = n.hardwareConcurrency || 4, mem = n.deviceMemory || 4;
    if (n.connection?.saveData) return 0;
    // no GPU: every canvas and layer is rasterized on the CPU, so draw the least we can
    if (softwareRendering()) return 0;
    if (cores <= 2 || mem <= 2) return 0;
    if (cores <= 4 || mem < 4) return 1;
    return 2;
  }

  get name(): string {
    return TIER_NAMES[this.tier];
  }

  /** Max device pixels per CSS pixel for canvas planes. */
  get dprCap(): number {
    return [1, 1.5, 2][this.tier];
  }

  /** Ambient life frame rate (breathing, blinks and glances still read at 10 fps; 30 is the ceiling). */
  get ambientFps(): number {
    return [10, 24, 30][this.tier];
  }

  /**
   * Canvas resolution relative to the display. Below 1 the compositor upscales the character planes: slightly
   * softer edges for ~35 % less rasterization, which is what matters when there is no GPU.
   */
  get resScale(): number {
    return [1, 1, 1][this.tier];
  }

  /** Call once per animated frame while a transition plays. */
  sample(now: number): void {
    if (this.last && now > this.last) {
      const dt = Math.min(250, now - this.last);
      this.ewma += (dt - this.ewma) * 0.1;
      this.samples++;
      // sustained: half a second of frames averaging below ~36 fps
      if (this.samples > 30 && this.ewma > 28) this.late++;
      else this.late = Math.max(0, this.late - 1);
      if (this.late > 20 && this.tier > 0) {
        this.tier = (this.tier - 1) as Tier;
        this.late = 0;
        this.samples = 0;
        this.ewma = 16.7;
        this.opts.onChange?.(this.tier);
      }
    }
    this.last = now;
  }

  /** A transition ended (gaps between transitions are not frame times). */
  pause(): void {
    this.last = 0;
  }
}

let soft: boolean | null = null;
/**
 * True when the browser renders without a GPU (blocklisted driver, VM, remote desktop): WebGL is unavailable or
 * its renderer is a software rasterizer. Checked once; the probe context is released immediately.
 */
export function softwareRendering(): boolean {
  if (soft != null) return soft;
  soft = false;
  try {
    if (typeof document === 'undefined') return soft;
    const c = document.createElement('canvas');
    const gl = (c.getContext('webgl2') || c.getContext('webgl')) as WebGLRenderingContext | null;
    if (!gl) { soft = true; return soft; }
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const r = String(gl.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER) || '');
    soft = /swiftshader|llvmpipe|softpipe|software|basic render|microsoft basic/i.test(r);
    gl.getExtension('WEBGL_lose_context')?.loseContext();
  } catch {
    soft = false;
  }
  return soft;
}
