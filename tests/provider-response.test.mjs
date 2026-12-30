import test from 'node:test';
import assert from 'node:assert/strict';
import { readProviderJson, isCompleteProviderResponse } from '../lib/provider-response.ts';

test('decodes UTF-8 across chunks', async () => { const bytes = new TextEncoder().encode(JSON.stringify({text:'caf\u00e9'})); const stream = new ReadableStream({start(c) { for (const byte of bytes) c.enqueue(Uint8Array.of(byte)); c.close(); }}); assert.deepEqual(await readProviderJson(new Response(stream)), {text:'caf\u00e9'}); });
test('rejects malformed and non-object JSON', async () => { for (const body of ['bad', 'null', '[]', '1']) await assert.rejects(readProviderJson(new Response(body))); await assert.rejects(readProviderJson(new Response(null))); });
test('cancels an oversized stream', async () => { let cancelled = false; const stream = new ReadableStream({start(c) { c.enqueue(new Uint8Array(1_000_001)); }, cancel() { cancelled = true; }}); await assert.rejects(readProviderJson(new Response(stream)), /too large/); assert.equal(cancelled, true); });
test('only complete provider responses proceed', () => { for (const value of [null, undefined, 'stop']) assert.equal(isCompleteProviderResponse(value), true); for (const value of ['length', 'content_filter', 'tool_calls', '', 0, {}]) assert.equal(isCompleteProviderResponse(value), false); });