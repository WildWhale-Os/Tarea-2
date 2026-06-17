export const getAll = `SELECT app.advisor_get_all() AS data`;
export const getByRut = `SELECT app.advisor_get_by_rut($1) AS data`;
export const upsert = `SELECT app.advisor_upsert($1, $2, $3) AS data`;
export const remove = `SELECT app.advisor_delete($1) AS data`;
