import { useState } from 'react';
import { rawApiRequest } from '../services/clinicApi';
import type { DoctorStatus, ServiceStatus } from '../types/clinic';

type ApiTab =
  | 'list-doctors'
  | 'create-doctor'
  | 'list-services'
  | 'create-service'
  | 'list-programs'
  | 'update-program'
  | 'delete-program';

interface ApiTesterConsoleProps {
  onMutated?: () => void;
}

export function ApiTesterConsole({ onMutated }: ApiTesterConsoleProps) {
  const [activeTab, setActiveTab] = useState<ApiTab>('list-doctors');
  const [statusLabel, setStatusLabel] = useState('READY');
  const [statusOk, setStatusOk] = useState(true);
  const [output, setOutput] = useState(
    '// Klik tombol "KIRIM REQUEST" untuk melihat respon JSON dari REST API Laravel...',
  );
  const [busy, setBusy] = useState(false);

  const [docName, setDocName] = useState('Dr. Sarah Amalia');
  const [docSpec, setDocSpec] = useState('Sp. Dermatologi Estetik');
  const [docPatients, setDocPatients] = useState('950+ Pasien');
  const [docStatus, setDocStatus] = useState<DoctorStatus>('available');

  const [srvName, setSrvName] = useState('Collagen Booster Treatment');
  const [srvDesc, setSrvDesc] = useState(
    'Perawatan intensif peremajaan kulit untuk menstimulasi produksi kolagen alami wajah.',
  );
  const [srvStatus, setSrvStatus] = useState<ServiceStatus>('available');

  const [progId, setProgId] = useState('1');
  const [progNama, setProgNama] = useState('Glowing Program Updated');
  const [progDesc, setProgDesc] = useState('Diperbarui lewat PUT /api/programs/{id}');

  async function runGet(endpoint: string) {
    setBusy(true);
    setOutput(`Memuat dari ${endpoint}...`);
    try {
      const res = await rawApiRequest(endpoint, 'GET');
      setStatusLabel(`HTTP ${res.status}`);
      setStatusOk(res.ok);
      setOutput(JSON.stringify(res.data, null, 2));
    } catch (err) {
      setStatusLabel('ERROR');
      setStatusOk(false);
      setOutput(`Gagal menghubungi server: ${(err as Error).message}`);
    } finally {
      setBusy(false);
    }
  }

  async function runCreateDoctor() {
    setBusy(true);
    setOutput('Mengirim POST /api/doctors via DoctorRequestDTO...');
    try {
      const res = await rawApiRequest('/api/doctors', 'POST', {
        name: docName,
        specialty: docSpec,
        patients: docPatients,
        status: docStatus,
      });
      setStatusLabel(`HTTP ${res.status}`);
      setStatusOk(res.ok);
      setOutput(JSON.stringify(res.data, null, 2));
      if (res.ok) onMutated?.();
    } catch (err) {
      setStatusLabel('ERROR');
      setStatusOk(false);
      setOutput(`Gagal menghubungi server: ${(err as Error).message}`);
    } finally {
      setBusy(false);
    }
  }

  async function runCreateService() {
    setBusy(true);
    setOutput('Mengirim POST /api/services via ServiceRequestDTO...');
    try {
      const res = await rawApiRequest('/api/services', 'POST', {
        name: srvName,
        description: srvDesc,
        status: srvStatus,
      });
      setStatusLabel(`HTTP ${res.status}`);
      setStatusOk(res.ok);
      setOutput(JSON.stringify(res.data, null, 2));
      if (res.ok) onMutated?.();
    } catch (err) {
      setStatusLabel('ERROR');
      setStatusOk(false);
      setOutput(`Gagal menghubungi server: ${(err as Error).message}`);
    } finally {
      setBusy(false);
    }
  }

  async function runUpdateProgram() {
    setBusy(true);
    setOutput(`Mengirim PUT /api/programs/${progId}...`);
    try {
      const res = await rawApiRequest(`/api/programs/${progId}`, 'PUT', {
        nama: progNama,
        deskripsi: progDesc,
      });
      setStatusLabel(`HTTP ${res.status}`);
      setStatusOk(res.ok);
      setOutput(JSON.stringify(res.data, null, 2));
      if (res.ok) onMutated?.();
    } catch (err) {
      setStatusLabel('ERROR');
      setStatusOk(false);
      setOutput(`Gagal menghubungi server: ${(err as Error).message}`);
    } finally {
      setBusy(false);
    }
  }

  async function runDeleteProgram() {
    setBusy(true);
    setOutput(`Mengirim DELETE /api/programs/${progId}...`);
    try {
      const res = await rawApiRequest(`/api/programs/${progId}`, 'DELETE');
      setStatusLabel(`HTTP ${res.status}`);
      setStatusOk(res.ok);
      setOutput(JSON.stringify(res.data, null, 2));
      if (res.ok) onMutated?.();
    } catch (err) {
      setStatusLabel('ERROR');
      setStatusOk(false);
      setOutput(`Gagal menghubungi server: ${(err as Error).message}`);
    } finally {
      setBusy(false);
    }
  }

  const tabs: { id: ApiTab; label: string }[] = [
    { id: 'list-doctors', label: 'GET /doctors' },
    { id: 'create-doctor', label: 'POST /doctors' },
    { id: 'list-services', label: 'GET /services' },
    { id: 'create-service', label: 'POST /services' },
    { id: 'list-programs', label: 'GET /programs' },
    { id: 'update-program', label: 'PUT /programs' },
    { id: 'delete-program', label: 'DELETE /programs' },
  ];

  return (
    <div>
      
    </div>
  );
}
