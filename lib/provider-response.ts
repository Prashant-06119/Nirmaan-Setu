const MAX_PROVIDER_BYTES = 1_000_000;
export async function readProviderJson(response: Response): Promise<Record<string, unknown>> {
    const reader = response.body?.getReader();
    if (!reader) throw new Error('AI provider returned an invalid response.');
    let total = 0;
    let body = '';
    const decoder = new TextDecoder();
    try {
        while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            total += value.byteLength;
            if (total > MAX_PROVIDER_BYTES) {
                void reader.cancel().catch(() => {});
                throw new Error('AI provider response is too large.');
            }
            body += decoder.decode(value, { stream: true });
        }
        body += decoder.decode();
    } finally { reader.releaseLock(); }
    let parsed: unknown;
    try { parsed = JSON.parse(body); } catch { throw new Error('AI provider returned invalid JSON.'); }
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('AI provider returned an invalid response.');
    return parsed as Record<string, unknown>;
}
export function isCompleteProviderResponse(reason: unknown): boolean { return reason == null || reason === 'stop'; }