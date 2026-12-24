'use client';

import React from 'react';
import { useInstansiConfig } from '@/lib/use-instansi-config';

interface KopSuratProps {
  className?: string;
  showLogo?: boolean;
}

export default function KopSurat({ className = '', showLogo = true }: KopSuratProps) {
  const config = useInstansiConfig();

  return (
    <div className={`w-full pb-3 mb-5 border-b-[2.5px] border-black text-black ${className}`}>
      <div className="flex items-center justify-start gap-4">
        {showLogo && (
          <img
            src="/images/logo-pln.svg"
            alt="Logo PT PLN (Persero)"
            className="h-[68px] w-auto object-contain flex-shrink-0"
          />
        )}
        <div className="text-left leading-tight">
          <div
            style={{
              fontFamily: 'Tahoma, Arial, sans-serif',
              fontSize: '14pt',
              fontWeight: 'bold',
              lineHeight: 1.18,
            }}
            className="tracking-normal uppercase text-black"
          >
            <div>{config.nama_instansi}</div>
            <div>{config.nama_unit}</div>
          </div>

          <div
            style={{
              fontFamily: 'Arial, sans-serif',
              fontSize: '8.5pt',
              lineHeight: 1.35,
            }}
            className="text-gray-800 mt-1"
          >
            <div>{config.alamat}</div>
            <div>
              Website: {config.website} &nbsp;|&nbsp; E-mail: <span className="text-blue-700 underline">{config.email}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
