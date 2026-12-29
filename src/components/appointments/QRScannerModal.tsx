import { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { isAxiosError } from 'axios';
import { FiX, FiCheckCircle } from 'react-icons/fi';
import { appointmentsApi } from '../../api/appointments';
import { alerts } from '../../lib/alerts';
import type { Appointment, ApiError } from '../../types';

const SCANNER_ID = 'qr-scanner-region';

export function QRScannerModal({ open, onClose, onCheckedIn }: {
  open: boolean;
  onClose: () => void;
  onCheckedIn: (appointment: Appointment) => void;
}) {
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const [scanning, setScanning] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;

    setError(null);
    const scanner = new Html5Qrcode(SCANNER_ID);
    scannerRef.current = scanner;

    scanner.start(
      { facingMode: 'environment' },
      { fps: 10, qrbox: 220 },
      (decodedText) => handleScan(decodedText),
      () => {} // errores de frame individual mientras enfoca — se ignoran, no son fallos reales
    )
      .then(() => setScanning(true))
      .catch(() => setError('No pudimos acceder a la cámara. Revisa los permisos del navegador.'));

    return () => {
      if (scannerRef.current?.isScanning) {
        scannerRef.current.stop().catch(() => {});
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  async function handleScan(decodedText: string) {
    if (processing) return;

    const match = decodedText.match(/^APPT-(\d+)$/);
    if (!match) {
      alerts.error('Este código no corresponde a una cita de la plataforma.');
      return;
    }

    setProcessing(true);
    if (scannerRef.current?.isScanning) {
      await scannerRef.current.pause(true);
    }

    try {
      const res = await appointmentsApi.checkIn(Number(match[1]));
      alerts.success(res.data.message);
      onCheckedIn(res.data.appointment);
      onClose();
    } catch (err) {
      alerts.error(isAxiosError<ApiError>(err) ? err.response?.data.message ?? 'No pudimos registrar la llegada.' : 'No pudimos registrar la llegada.');
      scannerRef.current?.resume();
    } finally {
      setProcessing(false);
    }
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 backdrop-blur-[2px] p-4" onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} className="w-full max-w-sm rounded-xl bg-white border border-ink/10 p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-display text-base text-ink flex items-center gap-2"><FiCheckCircle size={16} className="text-teal" /> Escanear cita</h3>
          <button onClick={onClose} className="text-ink/40 hover:text-ink transition"><FiX size={18} /></button>
        </div>

        {error ? (
          <p className="text-sm text-red-500 font-body">{error}</p>
        ) : (
          <>
            <div id={SCANNER_ID} className="rounded-lg overflow-hidden" />
            <p className="text-xs text-ink/40 font-body mt-3 text-center">
              {scanning ? 'Apunta la cámara al código QR del cliente.' : 'Iniciando cámara...'}
            </p>
          </>
        )}
      </div>
    </div>
  );
}