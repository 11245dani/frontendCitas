import { QRCodeSVG } from 'qrcode.react';

export function AppointmentQRCode({ appointmentId }: { appointmentId: number }) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-xl border border-ink/10 bg-white p-4">
      <QRCodeSVG value={`APPT-${appointmentId}`} size={120} fgColor="#14161A" />
      <p className="text-[11px] text-ink/40 font-body text-center">Muestra este código en el negocio</p>
    </div>
  );
}