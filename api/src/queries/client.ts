export const getAll = `SELECT app.client_get_all() AS data`;
export const getByRut = `SELECT app.client_get_by_rut($1) AS data`;
export const upsert = `SELECT app.client_upsert($1, $2, $3) AS data`;
export const remove = `SELECT app.client_delete($1) AS data`;
