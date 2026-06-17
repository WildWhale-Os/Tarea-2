export const getByRut = `SELECT app.entity_get_by_rut($1) AS data`;
export const upsert = `SELECT app.entity_upsert($1, $2, $3) AS data`;
export const remove = `SELECT app.entity_delete($1) AS data`;
