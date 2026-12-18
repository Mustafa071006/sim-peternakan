import { useState } from "react";

import { SelectField, TextField } from "../../components/ui/Field";
import { useVaksin } from "../../hooks/useMasters";

const OTHER = "__lainnya__";
const isAktif = (v) => String(v.status || "Aktif").toLowerCase() === "aktif";

/**
 * Nama vaksin: pilih dari master `vaksin` (yang Aktif) atau "Lainnya" untuk
 * mengetik sendiri. Nilai yang dikirim ke parent selalu nama vaksin (string),
 * karena `vaksinasi_lama` menyimpan nama, bukan id master.
 *
 * Parent yang mengosongkan form sebaiknya ikut mengganti `key` komponen ini
 * supaya mode "Lainnya" ikut ter-reset.
 */
export function VaksinNameField({ value, onChange, error, required, label = "Nama Vaksin" }) {
  const vaksinQ = useVaksin();
  const options = (vaksinQ.data || []).filter(isAktif).map((v) => v.nama);
  const inList = options.includes(value);
  const [custom, setCustom] = useState(false);

  // Nilai lama yang tidak ada di daftar (mis. saat mengubah data) otomatis
  // tampil sebagai "Lainnya".
  const showCustom = custom || (Boolean(value) && !inList && !vaksinQ.isLoading);

  const onSelect = (e) => {
    const next = e.target.value;
    if (next === OTHER) {
      setCustom(true);
      onChange("");
    } else {
      setCustom(false);
      onChange(next);
    }
  };

  return (
    <div className="space-y-3">
      <SelectField
        label={label}
        required={required}
        placeholder={vaksinQ.isLoading ? "Memuat daftar vaksin…" : "Pilih vaksin"}
        disabled={vaksinQ.isLoading}
        value={showCustom ? OTHER : inList ? value : ""}
        onChange={onSelect}
        error={showCustom ? undefined : error}
      >
        {options.map((nama) => (
          <option key={nama} value={nama}>
            {nama}
          </option>
        ))}
        <option value={OTHER}>Lainnya…</option>
      </SelectField>
      {showCustom ? (
        <TextField
          label="Nama vaksin lainnya"
          placeholder="Ketik nama vaksin"
          maxLength={150}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          error={error}
          autoFocus
        />
      ) : null}
    </div>
  );
}
