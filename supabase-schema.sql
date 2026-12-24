-- ==============================================================
-- SIMPAN PLN - SQL SCHEMA FOR SUPABASE
-- Run this in Supabase SQL Editor (SQL Editor -> New Query -> Run)
-- Project: bmqcdvlctfujdqpinxld
-- ==============================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ========== PROFILES ==========
CREATE TABLE IF NOT EXISTS profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  role VARCHAR(20) NOT NULL DEFAULT 'user' CHECK (role IN ('admin', 'user')),
  bidang VARCHAR(255),
  phone VARCHAR(50),
  avatar_url TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ========== KATEGORI ==========
CREATE TABLE IF NOT EXISTS kategori (
  id SERIAL PRIMARY KEY,
  nama_kategori VARCHAR(255) NOT NULL UNIQUE,
  deskripsi TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ========== SATUAN ==========
CREATE TABLE IF NOT EXISTS satuan (
  id SERIAL PRIMARY KEY,
  nama_satuan VARCHAR(100) NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ========== LOKASI ==========
CREATE TABLE IF NOT EXISTS lokasi (
  id SERIAL PRIMARY KEY,
  nama_lokasi VARCHAR(255) NOT NULL UNIQUE,
  deskripsi TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ========== TIM PEMOHON ==========
CREATE TABLE IF NOT EXISTS tim_pemohon (
  id SERIAL PRIMARY KEY,
  nama_tim VARCHAR(255) NOT NULL UNIQUE,
  penanggung_jawab VARCHAR(255),
  nip_pj VARCHAR(50),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ========== BARANG ==========
CREATE TABLE IF NOT EXISTS barang (
  id SERIAL PRIMARY KEY,
  kode_barang VARCHAR(50) NOT NULL UNIQUE,
  nama_barang VARCHAR(255) NOT NULL,
  id_kategori INT REFERENCES kategori(id) ON DELETE SET NULL,
  id_satuan INT REFERENCES satuan(id) ON DELETE SET NULL,
  id_lokasi INT REFERENCES lokasi(id) ON DELETE SET NULL,
  stok INT NOT NULL DEFAULT 0,
  stok_baseline INT NOT NULL DEFAULT 0,
  stok_minimum INT NOT NULL DEFAULT 0,
  foto_url TEXT,
  deskripsi TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE barang ADD COLUMN IF NOT EXISTS stok_baseline INT NOT NULL DEFAULT 0;

-- ========== TRANSAKSI MASUK ==========
CREATE TABLE IF NOT EXISTS transaksi_masuk (
  id SERIAL PRIMARY KEY,
  no_dokumen VARCHAR(50) NOT NULL UNIQUE,
  id_barang INT REFERENCES barang(id) ON DELETE CASCADE,
  jumlah INT NOT NULL CHECK (jumlah > 0),
  tanggal DATE NOT NULL DEFAULT CURRENT_DATE,
  sumber VARCHAR(50) NOT NULL DEFAULT 'Pembelian',
  no_surat_jalan VARCHAR(100),
  harga_satuan DECIMAL(15,2),
  keterangan TEXT,
  created_by VARCHAR(255),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ========== TRANSAKSI KELUAR ==========
CREATE TABLE IF NOT EXISTS transaksi_keluar (
  id SERIAL PRIMARY KEY,
  no_dokumen VARCHAR(50) NOT NULL UNIQUE,
  id_barang INT REFERENCES barang(id) ON DELETE CASCADE,
  jumlah INT NOT NULL CHECK (jumlah > 0),
  tanggal DATE NOT NULL DEFAULT CURRENT_DATE,
  tujuan VARCHAR(255),
  pemohon VARCHAR(255),
  keterangan TEXT,
  created_by VARCHAR(255),
  approved_by VARCHAR(255),
  status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ========== LAPORAN BULANAN ==========
CREATE TABLE IF NOT EXISTS laporan_bulanan (
  id SERIAL PRIMARY KEY,
  bulan INT NOT NULL CHECK (bulan >= 1 AND bulan <= 12),
  tahun INT NOT NULL,
  data_rekapitulasi JSONB NOT NULL DEFAULT '[]',
  generated_by VARCHAR(255),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(bulan, tahun)
);

-- ========== SEED DATA PLN ==========
INSERT INTO kategori (nama_kategori, deskripsi) VALUES
  ('Alat Tulis Kantor & Cetakan', 'Perlengkapan tulis, formulir, dan administrasi kantor'),
  ('Material Jaringan & Kabel', 'Kabel SR/TR/TM, konektor, isolator, dan aksesoris tiang'),
  ('Alat Pengukur & Pembatas (APP)', 'kWh meter, MCB, box APP, dan segel PLN'),
  ('Perlengkapan K3 & APD', 'Helm safety, sarung tangan isolasi, body harness, rompi kerja'),
  ('Peralatan Komputer & IT', 'Perangkat keras, toner printer, dan jaringan kantor'),
  ('Perlengkapan Rumah Tangga & Kebersihan', 'Kebutuhan operasional gudang dan kantor')
ON CONFLICT (nama_kategori) DO NOTHING;

INSERT INTO satuan (nama_satuan) VALUES
  ('Buah'), ('Unit'), ('Set'), ('Meter'), ('Roll'), ('Rim'),
  ('Pak'), ('Kotak'), ('Dus'), ('Lusin'), ('Lembar'), ('Pasang'), ('Batang')
ON CONFLICT (nama_satuan) DO NOTHING;

INSERT INTO lokasi (nama_lokasi, deskripsi) VALUES
  ('Gudang Utama Material', 'Area penyimpanan material utama PLN'),
  ('Rak APP & Meter', 'Rak penyimpanan kWh meter, MCB, dan segel'),
  ('Rak Kabel & Aksesoris', 'Area penyimpanan kabel, konektor, dan material jaringan'),
  ('Gudang ATK & Arsip', 'Ruang penyimpanan ATK, cetakan, dan dokumen'),
  ('Ruang K3 & APD', 'Tempat penyimpanan perlengkapan keselamatan kerja')
ON CONFLICT (nama_lokasi) DO NOTHING;

INSERT INTO tim_pemohon (nama_tim, penanggung_jawab, nip_pj) VALUES
  ('Manajemen Unit', 'Manager Unit PLN', '19840115 200901 1 001'),
  ('Keuangan, SDM & Umum', 'Supervisor Umum & SDM', '19880420 201201 2 002'),
  ('Perencanaan & Evaluasi', 'Asman Perencanaan', '19890712 201401 1 003'),
  ('Operasi & Pemeliharaan Jaringan', 'Supervisor Teknik / Jaringan', '19900318 201501 1 004'),
  ('Konstruksi & Penyambungan', 'Supervisor Konstruksi', '19910925 201601 1 005'),
  ('Transaksi Energi (TE)', 'Supervisor Transaksi Energi', '19921104 201701 2 006'),
  ('Pelayanan Pelanggan & Pemasaran', 'Supervisor Pelayanan Pelanggan', '19930614 201801 2 007'),
  ('K3L & Keamanan', 'Pejabat K3L & Keamanan', '19940228 201901 1 008')
ON CONFLICT (nama_tim) DO NOTHING;

-- Enable RLS and public policies for Anon client
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE barang ENABLE ROW LEVEL SECURITY;
ALTER TABLE kategori ENABLE ROW LEVEL SECURITY;
ALTER TABLE satuan ENABLE ROW LEVEL SECURITY;
ALTER TABLE lokasi ENABLE ROW LEVEL SECURITY;
ALTER TABLE tim_pemohon ENABLE ROW LEVEL SECURITY;
ALTER TABLE transaksi_masuk ENABLE ROW LEVEL SECURITY;
ALTER TABLE transaksi_keluar ENABLE ROW LEVEL SECURITY;
ALTER TABLE laporan_bulanan ENABLE ROW LEVEL SECURITY;

DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'barang' AND policyname = 'Public access to barang') THEN
    CREATE POLICY "Public access to barang" ON barang FOR ALL USING (true) WITH CHECK (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'kategori' AND policyname = 'Public access to kategori') THEN
    CREATE POLICY "Public access to kategori" ON kategori FOR ALL USING (true) WITH CHECK (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'satuan' AND policyname = 'Public access to satuan') THEN
    CREATE POLICY "Public access to satuan" ON satuan FOR ALL USING (true) WITH CHECK (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'lokasi' AND policyname = 'Public access to lokasi') THEN
    CREATE POLICY "Public access to lokasi" ON lokasi FOR ALL USING (true) WITH CHECK (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'tim_pemohon' AND policyname = 'Public access to tim_pemohon') THEN
    CREATE POLICY "Public access to tim_pemohon" ON tim_pemohon FOR ALL USING (true) WITH CHECK (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'transaksi_masuk' AND policyname = 'Public access to transaksi_masuk') THEN
    CREATE POLICY "Public access to transaksi_masuk" ON transaksi_masuk FOR ALL USING (true) WITH CHECK (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'transaksi_keluar' AND policyname = 'Public access to transaksi_keluar') THEN
    CREATE POLICY "Public access to transaksi_keluar" ON transaksi_keluar FOR ALL USING (true) WITH CHECK (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'laporan_bulanan' AND policyname = 'Public access to laporan_bulanan') THEN
    CREATE POLICY "Public access to laporan_bulanan" ON laporan_bulanan FOR ALL USING (true) WITH CHECK (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'profiles' AND policyname = 'Public access to profiles') THEN
    CREATE POLICY "Public access to profiles" ON profiles FOR ALL USING (true) WITH CHECK (true);
  END IF;
END $$;
