import VaksinasiModel from "../models/vaksinasiModel.js";
import PeriodeModel from "../models/periodeModel.js";
import { STATUS } from "../constants/status.js";

const fail = (message, statusCode) => {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
};

class VaksinasiService {
  static async getAll() {
    return await VaksinasiModel.getAll();
  }

  static async getById(id) {
    const data = await VaksinasiModel.getById(id);
    if (!data) throw fail("Data vaksinasi tidak ditemukan.", 404);
    return data;
  }

  /**
   * Periode harus milik kandang operator (PeriodeModel.getById sudah
   * membatasi ke kandang_operators) dan masih Aktif.
   */
  static async getEditablePeriode(periodeId, user) {
    const periode = await PeriodeModel.getById(periodeId, user);
    if (!periode) {
      throw fail("Periode tidak ditemukan pada kandang operator.", 404);
    }
    if (periode.status !== STATUS.AKTIF) {
      throw fail("Periode sudah selesai, data vaksinasi tidak bisa diubah.", 409);
    }
    return periode;
  }

  /**
   * Validasi tanggal + nama, lalu kembalikan nilai yang siap disimpan.
   * Tanggal selalu dibentuk sebagai string 'YYYY-MM-DD' lokal — bukan lewat
   * toISOString(), yang menggeser tanggal mundur sehari di zona UTC+7.
   */
  static async normalize(data, periode, exceptId = null) {
    const tanggalInput = new Date(data.tanggal);
    tanggalInput.setHours(0, 0, 0, 0);

    const tanggalMasuk = new Date(periode.tanggal_masuk);
    tanggalMasuk.setHours(0, 0, 0, 0);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (tanggalInput < tanggalMasuk) {
      throw fail("Tanggal vaksinasi tidak boleh sebelum tanggal masuk periode.", 422);
    }
    if (tanggalInput > today) {
      throw fail("Tanggal vaksinasi tidak boleh melebihi hari ini.", 422);
    }

    const nama = String(data.nama_vaksin || "").trim();
    if (!nama) throw fail("Nama vaksin wajib diisi.", 422);

    const tanggalSql = `${tanggalInput.getFullYear()}-${String(
      tanggalInput.getMonth() + 1,
    ).padStart(2, "0")}-${String(tanggalInput.getDate()).padStart(2, "0")}`;

    const duplicate = await VaksinasiModel.findDuplicate(
      periode.id,
      tanggalSql,
      nama,
      exceptId,
    );
    if (duplicate) {
      throw fail("Vaksinasi dengan nama dan tanggal tersebut sudah tercatat.", 409);
    }

    return { tanggal: tanggalSql, nama_vaksin: nama };
  }

  /**
   * @param {{ periode_id:number, tanggal:string, nama_vaksin:string }} data
   */
  static async create(data, user) {
    const periode = await this.getEditablePeriode(data.periode_id, user);
    const values = await this.normalize(data, periode);

    const id = await VaksinasiModel.create({ periode_id: periode.id, ...values });

    return { id };
  }

  /**
   * @param {{ tanggal:string, nama_vaksin:string }} data
   */
  static async update(id, data, user) {
    const existing = await this.getById(id);
    const periode = await this.getEditablePeriode(existing.periode_id, user);
    const values = await this.normalize(data, periode, existing.id);

    await VaksinasiModel.update(existing.id, values);

    return { id: existing.id };
  }

  static async delete(id, user) {
    const existing = await this.getById(id);
    await this.getEditablePeriode(existing.periode_id, user);

    await VaksinasiModel.delete(existing.id);
  }
}

export default VaksinasiService;
