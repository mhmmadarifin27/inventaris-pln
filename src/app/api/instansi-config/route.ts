import { NextResponse } from 'next/server';
import { getServiceSupabase } from '@/lib/supabase';

// Menyimpan konfigurasi identitas unit PLN & pejabat penandatangan pada
// tabel laporan_bulanan (bulan=1, tahun=0) agar tersinkron antar perangkat
// tanpa memerlukan perubahan skema tambahan di database.
const CONFIG_BULAN = 1;
const CONFIG_TAHUN = 0;

export async function GET() {
  try {
    const supabase = getServiceSupabase();
    const { data, error } = await supabase
      .from('laporan_bulanan')
      .select('data_rekapitulasi')
      .eq('bulan', CONFIG_BULAN)
      .eq('tahun', CONFIG_TAHUN)
      .maybeSingle();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    const config = data?.data_rekapitulasi?.instansi_config || null;
    return NextResponse.json({ data: config });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ error: 'Payload konfigurasi tidak valid' }, { status: 400 });
    }

    const supabase = getServiceSupabase();
    const { error } = await supabase
      .from('laporan_bulanan')
      .upsert(
        {
          bulan: CONFIG_BULAN,
          tahun: CONFIG_TAHUN,
          data_rekapitulasi: { instansi_config: body },
        },
        { onConflict: 'bulan,tahun' }
      );

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ success: true, data: body });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
