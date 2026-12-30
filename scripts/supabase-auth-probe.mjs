// Read-only Auth endpoint probe; never prints credentials or response bodies.
const raw = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
if (!raw || !key) { console.error('Supabase URL or publishable key missing'); process.exitCode = 1; }
else {
      try {
            const base = new URL(raw);
                if (base.protocol !== 'https:' || !/^[a-z0-9-]+\.supabase\.co$/i.test(base.hostname) || base.hostname === 'npqlddvudjkeyacjxpyw.supabase.co' || base.port || base.username || base.password || base.search || base.hash || !['', '/'].includes(base.pathname)) throw new Error('Unsupported project URL');
                    const response = await fetch(new URL('/auth/v1/settings', base), { headers: { apikey: key }, redirect: 'error', signal: AbortSignal.timeout(10000) });
                        console.log(`Supabase Auth endpoint: HTTP ${response.status}`);
                            if (!response.ok) process.exitCode = 1;
      } catch { console.error('Supabase Auth probe failed or project URL is not allowed'); process.exitCode = 1; }
}
