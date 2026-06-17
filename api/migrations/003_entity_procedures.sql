-- migrations/003_entity_procedures.sql

CREATE OR REPLACE FUNCTION app.entity_get_by_rut(p_rut VARCHAR)
RETURNS JSON AS $$
  SELECT row_to_json(e)
  FROM (
    SELECT rut, name, is_company AS "isCompany",
           created_at AS "createdAt", updated_at AS "updatedAt"
    FROM app.entities
    WHERE rut = p_rut AND deleted_at IS NULL
  ) e;
$$ LANGUAGE SQL STABLE;

CREATE OR REPLACE FUNCTION app.entity_upsert(
  p_rut VARCHAR,
  p_name VARCHAR,
  p_is_company BOOLEAN
) RETURNS JSON AS $$
DECLARE
  v_rut VARCHAR;
BEGIN
  INSERT INTO app.entities (rut, name, is_company, updated_at, deleted_at)
  VALUES (p_rut, p_name, p_is_company, NOW(), NULL)
  ON CONFLICT (rut) DO UPDATE
  SET name = EXCLUDED.name,
      is_company = EXCLUDED.is_company,
      updated_at = NOW(),
      deleted_at = NULL
  RETURNING rut INTO v_rut;

  RETURN (
    SELECT row_to_json(e)
    FROM (
      SELECT rut, name, is_company AS "isCompany",
             created_at AS "createdAt", updated_at AS "updatedAt"
      FROM app.entities
      WHERE rut = v_rut
    ) e
  );
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION app.entity_delete(p_rut VARCHAR)
RETURNS JSON AS $$
BEGIN
  -- Soft-delete de la entidad
  UPDATE app.entities SET deleted_at = NOW() WHERE rut = p_rut AND deleted_at IS NULL;
  
  -- Soft-delete transitivo de sus roles
  UPDATE app.clients SET deleted_at = NOW() WHERE rut = p_rut AND deleted_at IS NULL;
  UPDATE app.suppliers SET deleted_at = NOW() WHERE rut = p_rut AND deleted_at IS NULL;
  UPDATE app.advisors SET deleted_at = NOW() WHERE rut = p_rut AND deleted_at IS NULL;

  RETURN (
    SELECT row_to_json(e)
    FROM (
      SELECT rut, name, is_company AS "isCompany",
             created_at AS "createdAt", updated_at AS "updatedAt"
      FROM app.entities
      WHERE rut = p_rut
    ) e
  );
END;
$$ LANGUAGE plpgsql;
