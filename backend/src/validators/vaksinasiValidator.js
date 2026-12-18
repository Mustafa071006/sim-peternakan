import Joi from "joi";

const tanggal = Joi.date().required().messages({
  "any.required": "Tanggal wajib diisi.",
  "date.base": "Format tanggal tidak valid.",
});

const namaVaksin = Joi.string().trim().max(150).required().messages({
  "string.empty": "Nama vaksin wajib diisi.",
  "any.required": "Nama vaksin wajib diisi.",
  "string.max": "Nama vaksin maksimal 150 karakter.",
});

const createSchema = Joi.object({
  periode_id: Joi.number().integer().positive().required().messages({
    "any.required": "Periode wajib dipilih.",
    "number.base": "Periode tidak valid.",
  }),

  tanggal,

  nama_vaksin: namaVaksin,
});

// Periode tidak bisa dipindah lewat update — hanya tanggal & nama vaksin.
const updateSchema = Joi.object({
  tanggal,

  nama_vaksin: namaVaksin,
});

export default { createSchema, updateSchema };
