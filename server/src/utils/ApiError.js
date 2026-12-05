export class ApiError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details;
  }

  static badRequest(msg = 'Requisição inválida', details) {
    return new ApiError(400, msg, details);
  }
  static unauthorized(msg = 'Faça login para continuar') {
    return new ApiError(401, msg);
  }
  static forbidden(msg = 'Você não tem permissão para esta ação') {
    return new ApiError(403, msg);
  }
  static notFound(msg = 'Recurso não encontrado') {
    return new ApiError(404, msg);
  }
  static conflict(msg) {
    return new ApiError(409, msg);
  }
}
