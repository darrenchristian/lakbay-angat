import { createClient } from 'npm:@supabase/supabase-js@2.49.4';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
    if (!supabaseUrl || !serviceRoleKey) {
      return jsonResponse({ error: 'Server missing Supabase environment configuration.' }, 500);
    }

    const authHeader = req.headers.get('Authorization') ?? '';
    const token = authHeader.replace(/^Bearer\s+/i, '').trim();
    if (!token) {
      return jsonResponse({ error: 'Missing Authorization bearer token.' }, 401);
    }

    const admin = createClient(supabaseUrl, serviceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    const { data: userData, error: authErr } = await admin.auth.getUser(token);
    if (authErr || !userData?.user) {
      return jsonResponse({ error: 'Invalid or expired staff session.' }, 401);
    }
    const callerId = userData.user.id;

    const { data: callerProfile } = await admin
      .from('staff_profiles')
      .select('user_id, email, full_name, role')
      .eq('user_id', callerId)
      .maybeSingle();

    if (!callerProfile) {
      return jsonResponse({ error: 'Caller is not a registered staff member.' }, 403);
    }

    const { data: roleRow } = await admin
      .from('staff_roles')
      .select('id, permissions')
      .eq('id', callerProfile.role)
      .maybeSingle();

    const callerPermissions: string[] = Array.isArray(roleRow?.permissions)
      ? roleRow.permissions
      : [];
    const canManageUsers =
      callerProfile.role === 'admin' || callerPermissions.includes('manage_users_roles');

    const payload = await req.json();
    const action = String(payload?.action ?? '');

    // 1. Self password change (allowed for any signed-in staff user)
    if (action === 'change_own_password') {
      const newPassword = String(payload?.newPassword ?? '');
      if (newPassword.length < 8) {
        return jsonResponse({ error: 'Password must be at least 8 characters.' }, 400);
      }
      const { error } = await admin.auth.admin.updateUserById(callerId, {
        password: newPassword,
      });
      if (error) return jsonResponse({ error: error.message }, 400);
      return jsonResponse({ ok: true });
    }

    // All remaining actions require `manage_users_roles`
    if (!canManageUsers) {
      return jsonResponse(
        { error: 'You do not have permission to manage staff accounts and roles.' },
        403
      );
    }

    if (action === 'list_users') {
      const [{ data: profiles, error: profErr }, { data: authList, error: listErr }] =
        await Promise.all([
          admin
            .from('staff_profiles')
            .select('user_id, email, full_name, role, created_at')
            .order('created_at', { ascending: true }),
          admin.auth.admin.listUsers({ page: 1, perPage: 200 }),
        ]);

      if (profErr) return jsonResponse({ error: profErr.message }, 400);
      if (listErr) return jsonResponse({ error: listErr.message }, 400);

      const authById = new Map((authList?.users ?? []).map((u) => [u.id, u]));
      const users = (profiles ?? []).map((p) => ({
        id: p.user_id,
        email: p.email,
        fullName: p.full_name,
        role: p.role,
        createdAt: p.created_at,
        lastSignInAt: authById.get(p.user_id)?.last_sign_in_at ?? null,
      }));
      return jsonResponse({ users });
    }

    if (action === 'create_user') {
      const email = String(payload?.email ?? '').trim().toLowerCase();
      const fullName = String(payload?.fullName ?? '').trim();
      const password = String(payload?.password ?? '');
      const role = String(payload?.role ?? 'editor').trim();

      if (!email || !fullName) {
        return jsonResponse({ error: 'Full name and email are required.' }, 400);
      }
      if (password.length < 8) {
        return jsonResponse({ error: 'Password must be at least 8 characters.' }, 400);
      }

      const { data: created, error: createErr } = await admin.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: { full_name: fullName },
      });
      if (createErr || !created?.user) {
        return jsonResponse({ error: createErr?.message ?? 'Could not create user.' }, 400);
      }

      const { error: profErr } = await admin.from('staff_profiles').upsert(
        {
          user_id: created.user.id,
          email,
          full_name: fullName,
          role,
        },
        { onConflict: 'user_id' }
      );
      if (profErr) {
        await admin.auth.admin.deleteUser(created.user.id);
        return jsonResponse({ error: profErr.message }, 400);
      }

      return jsonResponse({
        user: {
          id: created.user.id,
          email,
          fullName,
          role,
          createdAt: created.user.created_at,
          lastSignInAt: null,
        },
      });
    }

    if (action === 'update_user') {
      const userId = String(payload?.userId ?? '').trim();
      const email = String(payload?.email ?? '').trim().toLowerCase();
      const fullName = String(payload?.fullName ?? '').trim();
      const role = String(payload?.role ?? '').trim();

      if (!userId || !email || !fullName || !role) {
        return jsonResponse({ error: 'userId, fullName, email, and role are required.' }, 400);
      }

      // Prevent removing the last admin
      const { data: targetProfile } = await admin
        .from('staff_profiles')
        .select('role')
        .eq('user_id', userId)
        .maybeSingle();

      if (targetProfile?.role === 'admin' && role !== 'admin') {
        const { count } = await admin
          .from('staff_profiles')
          .select('*', { count: 'exact', head: true })
          .eq('role', 'admin');
        if ((count ?? 0) <= 1) {
          return jsonResponse(
            { error: 'Cannot demote the last remaining Administrator account.' },
            400
          );
        }
      }

      const { error: authUpdErr } = await admin.auth.admin.updateUserById(userId, {
        email,
        email_confirm: true,
        user_metadata: { full_name: fullName },
      });
      if (authUpdErr) return jsonResponse({ error: authUpdErr.message }, 400);

      const { error: profUpdErr } = await admin
        .from('staff_profiles')
        .update({ email, full_name: fullName, role })
        .eq('user_id', userId);
      if (profUpdErr) return jsonResponse({ error: profUpdErr.message }, 400);

      return jsonResponse({ ok: true });
    }

    if (action === 'reset_password') {
      const userId = String(payload?.userId ?? '').trim();
      const newPassword = String(payload?.newPassword ?? '');
      if (!userId || newPassword.length < 8) {
        return jsonResponse(
          { error: 'Valid userId and a password of at least 8 characters are required.' },
          400
        );
      }

      const { error } = await admin.auth.admin.updateUserById(userId, {
        password: newPassword,
      });
      if (error) return jsonResponse({ error: error.message }, 400);
      return jsonResponse({ ok: true });
    }

    if (action === 'delete_user') {
      const userId = String(payload?.userId ?? '').trim();
      if (!userId) return jsonResponse({ error: 'userId is required.' }, 400);
      if (userId === callerId) {
        return jsonResponse({ error: 'You cannot delete your own active account.' }, 400);
      }

      const { data: targetProfile } = await admin
        .from('staff_profiles')
        .select('role')
        .eq('user_id', userId)
        .maybeSingle();

      if (targetProfile?.role === 'admin') {
        const { count } = await admin
          .from('staff_profiles')
          .select('*', { count: 'exact', head: true })
          .eq('role', 'admin');
        if ((count ?? 0) <= 1) {
          return jsonResponse({ error: 'Cannot delete the last Administrator account.' }, 400);
        }
      }

      const { error: delErr } = await admin.auth.admin.deleteUser(userId);
      if (delErr) return jsonResponse({ error: delErr.message }, 400);
      await admin.from('staff_profiles').delete().eq('user_id', userId);
      return jsonResponse({ ok: true });
    }

    return jsonResponse({ error: `Unsupported action: ${action}` }, 400);
  } catch (err) {
    return jsonResponse(
      { error: err instanceof Error ? err.message : 'Unexpected server error.' },
      500
    );
  }
});
