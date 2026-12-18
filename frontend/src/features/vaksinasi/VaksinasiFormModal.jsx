import { useState } from "react";

import { Modal } from "../../components/ui/Modal";
import { Button } from "../../components/ui/Button";
import { TextField } from "../../components/ui/Field";
import { toast } from "../../components/ui/toast";
import { useUpdateVaksinasi } from "../../hooks/useDailyRecords";
import { getErrorMessage } from "../../lib/http";
import { toApiDate } from "../../utils/format";
import { VaksinNameField } from "./VaksinNameField";

/** Ubah tanggal / nama vaksin satu entri vaksinasi (periode tetap). */
export function VaksinasiFormModal({ entry, periode, onClose }) {
  const update = useUpdateVaksinasi();
  const [tanggal, setTanggal] = useState(String(entry.tanggal).slice(0, 10));
  const [nama, setNama] = useState(entry.nama_vaksin || "");
  const [errors, setErrors] = useState({});

  const submit = () => {
    const next = {};
    if (!tanggal) next.tanggal = "Tanggal wajib diisi.";
    if (!nama.trim()) next.nama = "Nama vaksin wajib diisi.";
    setErrors(next);
    if (Object.keys(next).length) return;

    update.mutate(
      { id: entry.id, tanggal, nama_vaksin: nama.trim() },
      {
        onSuccess: () => {
          toast.success("Data vaksinasi diperbarui.");
          onClose();
        },
        onError: (e) => toast.error(getErrorMessage(e)),
      },
    );
  };

  return (
    <Modal
      open
      onClose={onClose}
      title="Ubah Data Vaksinasi"
      description={`Periode ${periode.kode_periode} · ${periode.kandang}`}
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={update.isPending}>
            Batal
          </Button>
          <Button onClick={submit} loading={update.isPending}>
            Simpan
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <TextField
          label="Tanggal Vaksinasi"
          type="date"
          required
          value={tanggal}
          min={String(periode.tanggal_masuk).slice(0, 10)}
          max={toApiDate(new Date())}
          onChange={(e) => setTanggal(e.target.value)}
          error={errors.tanggal}
        />
        <VaksinNameField required value={nama} onChange={setNama} error={errors.nama} />
      </div>
    </Modal>
  );
}
