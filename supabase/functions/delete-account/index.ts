// Deletes the caller's own account. Profile, cart and wishlist rows go with it
// (on delete cascade). Runs on Deno; the service role key never leaves the server.
import { createClient } from 'npm:@supabase/supabase-js@2';

// Needed by the web build only; native apps don't send preflight requests.
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers':
    'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

function reply(status: number, body: Record<string, unknown>): Response {
  return Response.json(body, { status, headers: corsHeaders });
}

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }
  if (request.method !== 'POST') {
    return reply(405, { error: 'method_not_allowed' });
  }

  const token = request.headers.get('Authorization')?.replace('Bearer ', '');
  if (!token) return reply(401, { error: 'unauthorized' });

  const admin = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );

  // The user id comes only from the verified token, never from the request body.
  const { data, error } = await admin.auth.getUser(token);
  if (error || !data.user) return reply(401, { error: 'unauthorized' });

  const { error: deleteError } = await admin.auth.admin.deleteUser(data.user.id);
  if (deleteError) {
    console.error('delete-account failed', deleteError);
    return reply(500, { error: 'delete_failed' });
  }

  return reply(200, { deleted: true });
});
