import { NextRequest, NextResponse } from 'next/server';
import { getServiceSupabase } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

/**
 * GET /api/users
 * Mengambil seluruh daftar akun dari Supabase Auth & tabel profiles.
 */
export async function GET() {
  try {
    const supabase = getServiceSupabase();

    const [{ data: profilesData, error: profErr }, { data: authList, error: authErr }] = await Promise.all([
      supabase.from('profiles').select('*').order('created_at', { ascending: false }),
      supabase.auth.admin.listUsers({ perPage: 500 }),
    ]);

    if (profErr) {
      return NextResponse.json({ error: profErr.message }, { status: 400 });
    }
    if (authErr) {
      return NextResponse.json({ error: authErr.message }, { status: 400 });
    }

    const authMap = new Map<string, any>();
    for (const au of authList?.users || []) {
      authMap.set(au.id, au);
    }

    const profileIds = new Set<string>();
    const merged: any[] = [];

    for (const p of profilesData || []) {
      profileIds.add(p.id);
      const au = authMap.get(p.id);
      merged.push({
        id: p.id,
        name: p.name || au?.user_metadata?.name || p.email?.split('@')[0] || 'Pegawai PLN',
        nip: au?.user_metadata?.nip || '',
        email: p.email || au?.email || '',
        role: p.role === 'admin' ? 'admin' : 'user',
        bidang: p.bidang || au?.user_metadata?.bidang || '',
        phone: p.phone || '',
        avatar_url: p.avatar_url || null,
        is_active: p.is_active !== false,
        created_at: (p.created_at || au?.created_at || new Date().toISOString()).split('T')[0],
      });
    }

    // Sertakan user di Supabase Auth yang belum punya baris di profiles
    for (const au of authList?.users || []) {
      if (profileIds.has(au.id)) continue;
      merged.push({
        id: au.id,
        name: au.user_metadata?.name || au.email?.split('@')[0] || 'Pegawai PLN',
        nip: au.user_metadata?.nip || '',
        email: au.email || '',
        role: au.user_metadata?.role === 'admin' ? 'admin' : 'user',
        bidang: au.user_metadata?.bidang || '',
        phone: au.phone || '',
        avatar_url: null,
        is_active: true,
        created_at: (au.created_at || new Date().toISOString()).split('T')[0],
      });
    }

    return NextResponse.json({ data: merged });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Gagal memuat data pengguna.' }, { status: 500 });
  }
}

/**
 * POST /api/users
 * Mendaftarkan akun baru langsung ke Supabase Auth + tabel profiles.
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const name = String(body.name || '').trim();
    const email = String(body.email || '').trim().toLowerCase();
    const role = body.role === 'admin' ? 'admin' : 'user';
    const bidang = String(body.bidang || '').trim();
    const nip = String(body.nip || '').trim();
    const phone = String(body.phone || '').trim();
    const avatar_url = body.avatar_url || null;
    const is_active = body.is_active !== false;
    const rawPass = String(body.password || '').trim();
    const password = rawPass.length > 0 ? rawPass : 'pln123';

    if (!name || !email) {
      return NextResponse.json({ error: 'Nama lengkap dan email wajib diisi.' }, { status: 400 });
    }
    if (password.length < 6) {
      return NextResponse.json({ error: 'Kata sandi minimal 6 karakter.' }, { status: 400 });
    }

    const supabase = getServiceSupabase();

    const { data: created, error: createErr } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { name, role, bidang, nip },
    });

    if (createErr || !created?.user) {
      return NextResponse.json({ error: createErr?.message || 'Gagal membuat akun di Supabase Auth.' }, { status: 400 });
    }

    const userId = created.user.id;
    const nowIso = new Date().toISOString();

    const { error: profErr } = await supabase.from('profiles').upsert({
      id: userId,
      name,
      email,
      role,
      bidang,
      phone: phone || null,
      avatar_url,
      is_active,
      created_at: nowIso,
      updated_at: nowIso,
    }, { onConflict: 'id' });

    if (profErr) {
      return NextResponse.json({ error: profErr.message }, { status: 400 });
    }

    return NextResponse.json({
      data: {
        id: userId,
        name,
        nip,
        email,
        role,
        bidang,
        phone,
        avatar_url,
        is_active,
        created_at: nowIso.split('T')[0],
      },
    }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Gagal menambah pengguna.' }, { status: 500 });
  }
}

/**
 * PUT /api/users
 * Memperbarui profil, status aktif, role, atau reset password di Supabase Auth & profiles.
 */
export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    const id = String(body.id || '').trim();
    if (!id) {
      return NextResponse.json({ error: 'ID pengguna wajib disertakan.' }, { status: 400 });
    }

    const supabase = getServiceSupabase();

    // Cek metadata user saat ini agar tidak menghapus field lain saat update parsial
    const { data: existingAuth } = await supabase.auth.admin.getUserById(id);
    const prevMeta = existingAuth?.user?.user_metadata || {};

    const authUpdate: Record<string, any> = {};
    const nextMeta: Record<string, any> = { ...prevMeta };
    let metaChanged = false;

    if (body.email !== undefined && String(body.email).trim()) {
      authUpdate.email = String(body.email).trim().toLowerCase();
      authUpdate.email_confirm = true;
    }
    if (body.name !== undefined) {
      nextMeta.name = String(body.name).trim();
      metaChanged = true;
    }
    if (body.role !== undefined) {
      nextMeta.role = body.role === 'admin' ? 'admin' : 'user';
      metaChanged = true;
    }
    if (body.bidang !== undefined) {
      nextMeta.bidang = String(body.bidang).trim();
      metaChanged = true;
    }
    if (body.nip !== undefined) {
      nextMeta.nip = String(body.nip).trim();
      metaChanged = true;
    }
    if (metaChanged) {
      authUpdate.user_metadata = nextMeta;
    }

    if (body.password !== undefined && String(body.password).trim().length > 0) {
      const nextPass = String(body.password).trim();
      if (nextPass.length < 6) {
        return NextResponse.json({ error: 'Kata sandi baru minimal 6 karakter.' }, { status: 400 });
      }
      authUpdate.password = nextPass;
    }

    if (Object.keys(authUpdate).length > 0) {
      const { error: authErr } = await supabase.auth.admin.updateUserById(id, authUpdate);
      if (authErr) {
        return NextResponse.json({ error: authErr.message }, { status: 400 });
      }
    }

    const profileUpdate: Record<string, any> = {
      updated_at: new Date().toISOString(),
    };
    if (body.name !== undefined) profileUpdate.name = String(body.name).trim();
    if (body.email !== undefined && String(body.email).trim()) profileUpdate.email = String(body.email).trim().toLowerCase();
    if (body.role !== undefined) profileUpdate.role = body.role === 'admin' ? 'admin' : 'user';
    if (body.bidang !== undefined) profileUpdate.bidang = String(body.bidang).trim();
    if (body.phone !== undefined) profileUpdate.phone = String(body.phone).trim() || null;
    if (body.avatar_url !== undefined) profileUpdate.avatar_url = body.avatar_url || null;
    if (body.is_active !== undefined) profileUpdate.is_active = Boolean(body.is_active);

    if (Object.keys(profileUpdate).length > 1) {
      const { error: profErr } = await supabase
        .from('profiles')
        .update(profileUpdate)
        .eq('id', id);

      if (profErr) {
        return NextResponse.json({ error: profErr.message }, { status: 400 });
      }
    }

    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Gagal memperbarui pengguna.' }, { status: 500 });
  }
}

/**
 * DELETE /api/users?id=...
 * Menghapus pengguna dari Supabase Auth & tabel profiles.
 */
export async function DELETE(req: NextRequest) {
  try {
    const id = req.nextUrl.searchParams.get('id')?.trim();
    if (!id) {
      return NextResponse.json({ error: 'Parameter id wajib diisi.' }, { status: 400 });
    }

    const supabase = getServiceSupabase();
    await supabase.from('profiles').delete().eq('id', id);
    const { error: authErr } = await supabase.auth.admin.deleteUser(id);
    if (authErr) {
      return NextResponse.json({ error: authErr.message }, { status: 400 });
    }

    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Gagal menghapus pengguna.' }, { status: 500 });
  }
}
