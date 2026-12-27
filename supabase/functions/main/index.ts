// Self-hosted Supabase Edge Runtime main router for Lakbay Angat
// Dispatches /manage-staff, /translate-content, and /sync-facebook to isolated workers.

const ALLOWED_FUNCTIONS = new Set([
  'manage-staff',
  'translate-content',
  'sync-facebook',
]);

Deno.serve(async (req: Request) => {
  const url = new URL(req.url);
  const pathParts = url.pathname.split('/').filter(Boolean);
  const serviceName = pathParts[0] ?? '';

  if (serviceName === 'health' || serviceName === '') {
    return new Response(JSON.stringify({ status: 'ok' }), {
      headers: { 'Content-Type': 'application/json' },
    });
  }

  if (!ALLOWED_FUNCTIONS.has(serviceName)) {
    return new Response(JSON.stringify({ error: `Unknown function: ${serviceName}` }), {
      status: 404,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const servicePath = `/home/deno/functions/${serviceName}`;
  const envVarsObj = Deno.env.toObject();
  const envVars = Object.entries(envVarsObj);

  try {
    // @ts-expect-error EdgeRuntime is injected by supabase/edge-runtime
    const worker = await EdgeRuntime.userWorkers.create({
      servicePath,
      memoryLimitMb: 256,
      workerTimeoutMs: 60_000,
      noModuleCache: false,
      envVars,
    });
    return await worker.fetch(req);
  } catch (err) {
    console.error(`Edge worker error (${serviceName}):`, err);
    return new Response(
      JSON.stringify({
        error: err instanceof Error ? err.message : 'Edge function execution error',
      }),
      {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  }
});
