import { useMemo, useState } from "react";
import { Download, Pencil, Syringe, Trash2 } from "lucide-react";
import { differenceInCalendarDays, parseISO } from "date-fns";

import { Card } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { DataTable } from "../../components/ui/DataTable";
import { DropdownMenu } from "../../components/ui/DropdownMenu";
import { ConfirmDialog } from "../../components/ui/Modal";
import { Pagination } from "../../components/ui/Pagination";
import { SearchInput } from "../../components/ui/SearchInput";
import { EmptyState, ErrorState } from "../../components/ui/States";
import { toast } from "../../components/ui/toast";
import { useDeleteVaksinasi, useVaksinasiList } from "../../hooks/useDailyRecords";
import { byPeriode } from "../analytics/compute";
import { getErrorMessage } from "../../lib/http";
import { downloadCsv } from "../../utils/export";
import { formatDate } from "../../utils/format";
import { VaksinasiFormModal } from "./VaksinasiFormModal";

const PAGE_SIZE = 10;
const d = (v) => String(v || "").slice(0, 10);
const num = (v) => (Number.isFinite(Number(v)) ? Number(v) : 0);

/** Umur ayam (hari) pada tanggal tertentu — rumus sama dengan useDailyLog. */
const umurHariPada = (periode, iso) =>
  num(periode.umur_awal_vendor ?? periode.umur_masuk) * 7 +
  Math.max(0, differenceInCalendarDays(parseISO(iso), parseISO(d(periode.tanggal_masuk))));

/**
 * Riwayat vaksinasi periode aktif untuk halaman Riwayat Data (filter Jenis
 * Data = Vaksinasi). Operator kandang bisa mengubah/menghapus selama periode
 * masih Aktif — backend yang menegakkan aturannya.
 */
export function VaksinasiRiwayatCard({ periode, from, to }) {
  const vaksinasiQ = useVaksinasiList();
  const remove = useDeleteVaksinasi();

  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return byPeriode(vaksinasiQ.data, periode.id)
      .map((r) => ({ ...r, iso: d(r.tanggal) }))
      .filter((r) => (!from || r.iso >= from) && (!to || r.iso <= to))
      .filter(
        (r) =>
          !q ||
          r.iso.includes(q) ||
          formatDate(r.iso).toLowerCase().includes(q) ||
          String(r.nama_vaksin).toLowerCase().includes(q),
      )
      .sort((a, b) => b.iso.localeCompare(a.iso) || b.id - a.id)
      .map((r, i) => ({ ...r, no: i + 1, umurHari: umurHariPada(periode, r.iso) }));
  }, [vaksinasiQ.data, periode, from, to, search]);

  const totalPages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageRows = rows.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const exportCsv = () =>
    downloadCsv(
      `vaksinasi-${periode.kode_periode || "data"}`,
      [
        { header: "Tanggal", value: (r) => r.iso },
        { header: "Umur (minggu)", value: (r) => Math.floor(r.umurHari / 7) },
        { header: "Umur (hari)", value: (r) => r.umurHari % 7 },
        { header: "Nama Vaksin", value: (r) => r.nama_vaksin },
      ],
      rows,
    );

  const confirmDelete = () =>
    remove.mutate(deleting.id, {
      onSuccess: () => {
        toast.success("Data vaksinasi dihapus.");
        setDeleting(null);
      },
      onError: (e) => toast.error(getErrorMessage(e)),
    });

  const columns = [
    { key: "no", header: "No", width: 56 },
    {
      key: "iso",
      header: "Tanggal",
      render: (r) => <span className="font-medium text-ink">{formatDate(r.iso)}</span>,
    },
    {
      key: "umur",
      header: "Umur (minggu/hari)",
      render: (r) => `${Math.floor(r.umurHari / 7)} mgg ${r.umurHari % 7} hr`,
    },
    {
      key: "nama_vaksin",
      header: "Nama Vaksin",
      render: (r) => <span className="font-semibold text-ink">{r.nama_vaksin}</span>,
    },
    {
      key: "aksi",
      header: "",
      width: 56,
      align: "right",
      render: (r) => (
        <DropdownMenu
          items={[
            { label: "Ubah", icon: Pencil, onClick: () => setEditing(r) },
            {
              label: "Hapus",
              icon: Trash2,
              tone: "danger",
              onClick: () => setDeleting(r),
            },
          ]}
        />
      ),
    },
  ];

  return (
    <Card className="p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-[15px] font-semibold text-ink">Data Vaksinasi</h3>
          <p className="text-[13px] text-muted">
            Vaksinasi periode ini. Bisa diubah atau dihapus selama periode masih aktif.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <SearchInput
            value={search}
            onChange={(v) => {
              setSearch(v);
              setPage(1);
            }}
            placeholder="Cari tanggal / vaksin…"
            className="w-56"
          />
          <Button variant="outline" icon={Download} onClick={exportCsv} disabled={!rows.length}>
            Unduh Data
          </Button>
        </div>
      </div>

      <div className="mt-4">
        {vaksinasiQ.isError ? (
          <ErrorState error={vaksinasiQ.error} onRetry={vaksinasiQ.refetch} />
        ) : (
          <DataTable
            columns={columns}
            rows={pageRows}
            loading={vaksinasiQ.isLoading}
            empty={
              <EmptyState
                icon={Syringe}
                title="Belum ada vaksinasi pada rentang ini"
                description="Vaksinasi dicatat lewat halaman Input Harian."
              />
            }
          />
        )}
      </div>

      {rows.length > PAGE_SIZE ? (
        <div className="mt-4">
          <Pagination
            page={safePage}
            totalPages={totalPages}
            totalItems={rows.length}
            pageSize={PAGE_SIZE}
            onChange={setPage}
          />
        </div>
      ) : null}

      {editing ? (
        <VaksinasiFormModal
          entry={editing}
          periode={periode}
          onClose={() => setEditing(null)}
        />
      ) : null}

      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={confirmDelete}
        loading={remove.isPending}
        tone="danger"
        title="Hapus data vaksinasi?"
        description={
          deleting
            ? `Vaksin ${deleting.nama_vaksin} tanggal ${formatDate(deleting.iso)} akan dihapus permanen.`
            : undefined
        }
        confirmLabel="Ya, Hapus"
      />
    </Card>
  );
}
