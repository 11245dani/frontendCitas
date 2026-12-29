import api from './axios';

export interface ExportFilters {
  from?: string;
  to?: string;
  status?: string;
  service_id?: number;
  worker_id?: number;
  format: 'csv' | 'xlsx';
}

async function download(url: string, params: ExportFilters, filename: string) {
  const res = await api.get(url, { params, responseType: 'blob' });
  const blob = new Blob([res.data]);
  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = objectUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(objectUrl);
}

export const exportsApi = {
  appointments: (filters: ExportFilters) => {
    const ext = filters.format === 'xlsx' ? 'xlsx' : 'csv';
    return download('/exports/appointments', filters, `citas_${new Date().toISOString().slice(0, 10)}.${ext}`);
  },
  revenue: (filters: ExportFilters) => {
    const ext = filters.format === 'xlsx' ? 'xlsx' : 'csv';
    return download('/exports/revenue', filters, `ingresos_${new Date().toISOString().slice(0, 10)}.${ext}`);
  },
};