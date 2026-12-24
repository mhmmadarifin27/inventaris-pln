export type MasterTipe = 'kategori' | 'satuan' | 'lokasi' | 'tim';

interface TableConf {
  table: string;
  nameCol: string;
  descCol: string | null;
}

export const MASTER_CONF: Record<MasterTipe, TableConf> = {
  kategori: { table: 'kategori', nameCol: 'nama_kategori', descCol: 'deskripsi' },
  satuan: { table: 'satuan', nameCol: 'nama_satuan', descCol: null },
  lokasi: { table: 'lokasi', nameCol: 'nama_lokasi', descCol: 'deskripsi' },
  tim: { table: 'tim_pemohon', nameCol: 'nama_tim', descCol: null },
};

export function mapMasterToLocal(tipe: MasterTipe, row: any) {
  const conf = MASTER_CONF[tipe];
  if (tipe === 'tim') {
    return {
      id: row.id,
      nama_tim: row.nama_tim,
      penanggung_jawab: row.penanggung_jawab || '',
      nip_pj: row.nip_pj || '',
    };
  }
  const base: any = { id: row.id };
  if (conf.descCol) base.deskripsi = row.deskripsi || null;
  base.nama =
    tipe === 'kategori'
      ? row.nama_kategori
      : row.nama_satuan ?? row.nama_lokasi;
  return base;
}

export function mapMasterToCloud(tipe: MasterTipe, item: any) {
  const conf = MASTER_CONF[tipe];
  if (tipe === 'tim') {
    const namaTim = String(item.nama_tim || '').trim();
    if (!namaTim) return null;
    return {
      nama_tim: namaTim,
      penanggung_jawab: String(item.penanggung_jawab || '').trim(),
      nip_pj: String(item.nip_pj || '').trim(),
    };
  }
  const nama = String(item.nama || '').trim();
  if (!nama) return null;
  const payload: Record<string, any> = { [conf.nameCol]: nama };
  if (conf.descCol) payload[conf.descCol] = String(item.deskripsi || '').trim() || null;
  return payload;
}
