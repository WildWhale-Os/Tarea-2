export const getAll = `SELECT app.supplier_get_all() AS data`;
export const getByRut = `SELECT app.supplier_get_by_rut($1) AS data`;
export const upsert = `SELECT app.supplier_upsert($1, $2, $3) AS data`;
export const remove = `SELECT app.supplier_delete($1) AS data`;
