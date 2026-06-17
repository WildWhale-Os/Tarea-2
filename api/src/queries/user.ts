export const getByEmail = `SELECT app.user_get_by_email($1) AS data`;
export const getById = `SELECT app.user_get_by_id($1) AS data`;
export const insertRefreshToken = `SELECT app.user_refresh_token_insert($1, $2, $3) AS data`;
export const getActiveRefreshTokens = `SELECT app.user_refresh_tokens_get_active($1) AS data`;
export const revokeRefreshToken = `SELECT app.user_refresh_token_revoke($1) AS data`;
export const revokeAllRefreshTokens = `SELECT app.user_refresh_tokens_revoke_all($1) AS data`;
export const blacklistToken = `SELECT app.token_blacklist_insert($1, $2, $3) AS data`;
