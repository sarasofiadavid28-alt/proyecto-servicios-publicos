// Envuelve un manejador async: responde JSON o delega el error al manejador central.
exports.envolver = (fn, status = 200) => async (req, res, next) => {
  try {
    res.status(status).json(await fn(req));
  } catch (e) { next(e); }
};
