/**
 * Boots the real Worker bundle in workerd (the Cloudflare runtime), not Node.
 * The rest of the suite runs under Node, where emscripten modules take their
 * Node code path, so a bundle that only breaks on Cloudflare passes there.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { unstable_startWorker } from 'wrangler';

type Worker = Awaited<ReturnType<typeof unstable_startWorker>>;
let worker: Worker;

beforeAll(async () => {
  worker = await unstable_startWorker({
    config: 'wrangler.jsonc',
    dev: { remote: false, inspector: false, server: { port: 0 }, logLevel: 'error' },
  });
  await worker.ready;
}, 120_000);

afterAll(async () => {
  await worker?.dispose();
});

describe('Worker bundle in workerd', () => {
  it('renders an error card as SVG without touching GitHub, which exercises satori text shaping', async () => {
    const res = await worker.fetch('http://localhost/card/octo/widget-kit.svg?variant=0');
    expect(res.status).toBe(400);
    expect(res.headers.get('content-type')).toMatch(/^image\/svg\+xml/);
    expect(await res.text()).toContain('<svg');
  });

  it('renders an error card as PNG through resvg', async () => {
    const res = await worker.fetch('http://localhost/card/octo/widget-kit.png?variant=0');
    expect(res.status).toBe(400);
    expect(res.headers.get('content-type')).toBe('image/png');
    const bytes = new Uint8Array(await res.arrayBuffer());
    expect([...bytes.slice(0, 4)]).toEqual([0x89, 0x50, 0x4e, 0x47]);
  });
});
