import VaksinasiService from "../services/vaksinasiService.js";
import ResponseHelper from "../helpers/response.js";

class VaksinasiController {
  static async getAll(req, res, next) {
    try {
      const data = await VaksinasiService.getAll();
      return ResponseHelper.success(res, data, "Data vaksinasi berhasil diambil.");
    } catch (error) {
      next(error);
    }
  }

  static async getById(req, res, next) {
    try {
      const data = await VaksinasiService.getById(req.params.id);
      return ResponseHelper.success(res, data, "Detail vaksinasi berhasil diambil.");
    } catch (error) {
      next(error);
    }
  }

  static async create(req, res, next) {
    try {
      const result = await VaksinasiService.create(req.body, req.user);
      return ResponseHelper.created(res, result, "Data vaksinasi berhasil ditambahkan.");
    } catch (error) {
      next(error);
    }
  }

  static async update(req, res, next) {
    try {
      const result = await VaksinasiService.update(req.params.id, req.body, req.user);
      return ResponseHelper.updated(res, result, "Data vaksinasi berhasil diperbarui.");
    } catch (error) {
      next(error);
    }
  }

  static async delete(req, res, next) {
    try {
      await VaksinasiService.delete(req.params.id, req.user);
      return ResponseHelper.deleted(res, "Data vaksinasi berhasil dihapus.");
    } catch (error) {
      next(error);
    }
  }
}

export default VaksinasiController;
