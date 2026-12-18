import api from "../lib/axios";
import { pickPayload } from "../lib/http";

export const vaksinasiService = {
  async list() {
    return pickPayload(await api.get("/vaksinasi")) || [];
  },

  async get(id) {
    return pickPayload(await api.get(`/vaksinasi/${id}`));
  },

  /**
   * Operator only. Backend table: `vaksinasi_lama`.
   * @param {{ periode_id:number, tanggal:string, nama_vaksin:string }} body
   */
  async create(body) {
    return pickPayload(await api.post("/vaksinasi", body));
  },

  /**
   * Operator kandang terkait saja, selama periode masih Aktif.
   * @param {number} id
   * @param {{ tanggal:string, nama_vaksin:string }} body
   */
  async update(id, body) {
    return pickPayload(await api.put(`/vaksinasi/${id}`, body));
  },

  async remove(id) {
    return pickPayload(await api.delete(`/vaksinasi/${id}`));
  },
};
