-- migrations/002_entities_crud.sql

-- Tabla principal de entidades
CREATE TABLE app.entities (
  rut          VARCHAR(20) PRIMARY KEY,
  name         VARCHAR(255) NOT NULL,
  is_company   BOOLEAN NOT NULL,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at   TIMESTAMPTZ DEFAULT NULL
);

-- Tabla de rol: Clients
CREATE TABLE app.clients (
  rut          VARCHAR(20) PRIMARY KEY REFERENCES app.entities(rut) ON DELETE CASCADE,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at   TIMESTAMPTZ DEFAULT NULL
);

-- Tabla de rol: Suppliers
CREATE TABLE app.suppliers (
  rut          VARCHAR(20) PRIMARY KEY REFERENCES app.entities(rut) ON DELETE CASCADE,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at   TIMESTAMPTZ DEFAULT NULL
);

-- Tabla de rol: Advisors
CREATE TABLE app.advisors (
  rut          VARCHAR(20) PRIMARY KEY REFERENCES app.entities(rut) ON DELETE CASCADE,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at   TIMESTAMPTZ DEFAULT NULL
);

-- Indices para optimizar busquedas por soft delete
CREATE INDEX idx_entities_active ON app.entities(rut) WHERE deleted_at IS NULL;
CREATE INDEX idx_clients_active ON app.clients(rut) WHERE deleted_at IS NULL;
CREATE INDEX idx_suppliers_active ON app.suppliers(rut) WHERE deleted_at IS NULL;
CREATE INDEX idx_advisors_active ON app.advisors(rut) WHERE deleted_at IS NULL;


-- ==========================================
-- STORED PROCEDURES FOR CLIENTS
-- ==========================================

CREATE OR REPLACE FUNCTION app.client_get_all()
RETURNS JSON AS $$
  SELECT COALESCE(json_agg(row_to_json(c)), '[]')
  FROM (
    SELECT e.rut, e.name, e.is_company AS "isCompany",
           e.created_at AS "createdAt", e.updated_at AS "updatedAt"
    FROM app.entities e
    INNER JOIN app.clients cl ON e.rut = cl.rut
    WHERE e.deleted_at IS NULL AND cl.deleted_at IS NULL
    ORDER BY e.name
  ) c;
$$ LANGUAGE SQL STABLE;

CREATE OR REPLACE FUNCTION app.client_get_by_rut(p_rut VARCHAR)
RETURNS JSON AS $$
  SELECT row_to_json(c)
  FROM (
    SELECT e.rut, e.name, e.is_company AS "isCompany",
           e.created_at AS "createdAt", e.updated_at AS "updatedAt"
    FROM app.entities e
    INNER JOIN app.clients cl ON e.rut = cl.rut
    WHERE e.rut = p_rut AND e.deleted_at IS NULL AND cl.deleted_at IS NULL
  ) c;
$$ LANGUAGE SQL STABLE;

CREATE OR REPLACE FUNCTION app.client_upsert(
  p_rut VARCHAR,
  p_name VARCHAR,
  p_is_company BOOLEAN
) RETURNS JSON AS $$
DECLARE
  v_rut VARCHAR;
BEGIN
  -- Upsert en la tabla de entidades base
  INSERT INTO app.entities (rut, name, is_company, updated_at, deleted_at)
  VALUES (p_rut, p_name, p_is_company, NOW(), NULL)
  ON CONFLICT (rut) DO UPDATE
  SET name = EXCLUDED.name,
      is_company = EXCLUDED.is_company,
      updated_at = NOW(),
      deleted_at = NULL
  RETURNING rut INTO v_rut;

  -- Upsert en la tabla de rol cliente
  INSERT INTO app.clients (rut, deleted_at)
  VALUES (v_rut, NULL)
  ON CONFLICT (rut) DO UPDATE
  SET deleted_at = NULL;

  RETURN (
    SELECT row_to_json(c)
    FROM (
      SELECT e.rut, e.name, e.is_company AS "isCompany",
             e.created_at AS "createdAt", e.updated_at AS "updatedAt"
      FROM app.entities e
      INNER JOIN app.clients cl ON e.rut = cl.rut
      WHERE e.rut = v_rut AND e.deleted_at IS NULL AND cl.deleted_at IS NULL
    ) c
  );
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION app.client_delete(p_rut VARCHAR)
RETURNS JSON AS $$
  UPDATE app.clients SET deleted_at = NOW() WHERE rut = p_rut AND deleted_at IS NULL;

  SELECT COALESCE(json_agg(row_to_json(c)), '[]')
  FROM (
    SELECT e.rut, e.name, e.is_company AS "isCompany",
           e.created_at AS "createdAt", e.updated_at AS "updatedAt"
    FROM app.entities e
    INNER JOIN app.clients cl ON e.rut = cl.rut
    WHERE e.deleted_at IS NULL AND cl.deleted_at IS NULL
    ORDER BY e.name
  ) c;
$$ LANGUAGE SQL;


-- ==========================================
-- STORED PROCEDURES FOR SUPPLIERS
-- ==========================================

CREATE OR REPLACE FUNCTION app.supplier_get_all()
RETURNS JSON AS $$
  SELECT COALESCE(json_agg(row_to_json(s)), '[]')
  FROM (
    SELECT e.rut, e.name, e.is_company AS "isCompany",
           e.created_at AS "createdAt", e.updated_at AS "updatedAt"
    FROM app.entities e
    INNER JOIN app.suppliers sp ON e.rut = sp.rut
    WHERE e.deleted_at IS NULL AND sp.deleted_at IS NULL
    ORDER BY e.name
  ) s;
$$ LANGUAGE SQL STABLE;

CREATE OR REPLACE FUNCTION app.supplier_get_by_rut(p_rut VARCHAR)
RETURNS JSON AS $$
  SELECT row_to_json(s)
  FROM (
    SELECT e.rut, e.name, e.is_company AS "isCompany",
           e.created_at AS "createdAt", e.updated_at AS "updatedAt"
    FROM app.entities e
    INNER JOIN app.suppliers sp ON e.rut = sp.rut
    WHERE e.rut = p_rut AND e.deleted_at IS NULL AND sp.deleted_at IS NULL
  ) s;
$$ LANGUAGE SQL STABLE;

CREATE OR REPLACE FUNCTION app.supplier_upsert(
  p_rut VARCHAR,
  p_name VARCHAR,
  p_is_company BOOLEAN
) RETURNS JSON AS $$
DECLARE
  v_rut VARCHAR;
BEGIN
  -- Upsert en la tabla de entidades base
  INSERT INTO app.entities (rut, name, is_company, updated_at, deleted_at)
  VALUES (p_rut, p_name, p_is_company, NOW(), NULL)
  ON CONFLICT (rut) DO UPDATE
  SET name = EXCLUDED.name,
      is_company = EXCLUDED.is_company,
      updated_at = NOW(),
      deleted_at = NULL
  RETURNING rut INTO v_rut;

  -- Upsert en la tabla de rol proveedor
  INSERT INTO app.suppliers (rut, deleted_at)
  VALUES (v_rut, NULL)
  ON CONFLICT (rut) DO UPDATE
  SET deleted_at = NULL;

  RETURN (
    SELECT row_to_json(s)
    FROM (
      SELECT e.rut, e.name, e.is_company AS "isCompany",
             e.created_at AS "createdAt", e.updated_at AS "updatedAt"
      FROM app.entities e
      INNER JOIN app.suppliers sp ON e.rut = sp.rut
      WHERE e.rut = v_rut AND e.deleted_at IS NULL AND sp.deleted_at IS NULL
    ) s
  );
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION app.supplier_delete(p_rut VARCHAR)
RETURNS JSON AS $$
  UPDATE app.suppliers SET deleted_at = NOW() WHERE rut = p_rut AND deleted_at IS NULL;

  SELECT COALESCE(json_agg(row_to_json(s)), '[]')
  FROM (
    SELECT e.rut, e.name, e.is_company AS "isCompany",
           e.created_at AS "createdAt", e.updated_at AS "updatedAt"
    FROM app.entities e
    INNER JOIN app.suppliers sp ON e.rut = sp.rut
    WHERE e.deleted_at IS NULL AND sp.deleted_at IS NULL
    ORDER BY e.name
  ) s;
$$ LANGUAGE SQL;


-- ==========================================
-- STORED PROCEDURES FOR ADVISORS
-- ==========================================

CREATE OR REPLACE FUNCTION app.advisor_get_all()
RETURNS JSON AS $$
  SELECT COALESCE(json_agg(row_to_json(a)), '[]')
  FROM (
    SELECT e.rut, e.name, e.is_company AS "isCompany",
           e.created_at AS "createdAt", e.updated_at AS "updatedAt"
    FROM app.entities e
    INNER JOIN app.advisors ad ON e.rut = ad.rut
    WHERE e.deleted_at IS NULL AND ad.deleted_at IS NULL
    ORDER BY e.name
  ) a;
$$ LANGUAGE SQL STABLE;

CREATE OR REPLACE FUNCTION app.advisor_get_by_rut(p_rut VARCHAR)
RETURNS JSON AS $$
  SELECT row_to_json(a)
  FROM (
    SELECT e.rut, e.name, e.is_company AS "isCompany",
           e.created_at AS "createdAt", e.updated_at AS "updatedAt"
    FROM app.entities e
    INNER JOIN app.advisors ad ON e.rut = ad.rut
    WHERE e.rut = p_rut AND e.deleted_at IS NULL AND ad.deleted_at IS NULL
  ) a;
$$ LANGUAGE SQL STABLE;

CREATE OR REPLACE FUNCTION app.advisor_upsert(
  p_rut VARCHAR,
  p_name VARCHAR,
  p_is_company BOOLEAN
) RETURNS JSON AS $$
DECLARE
  v_rut VARCHAR;
BEGIN
  -- Upsert en la tabla de entidades base
  INSERT INTO app.entities (rut, name, is_company, updated_at, deleted_at)
  VALUES (p_rut, p_name, p_is_company, NOW(), NULL)
  ON CONFLICT (rut) DO UPDATE
  SET name = EXCLUDED.name,
      is_company = EXCLUDED.is_company,
      updated_at = NOW(),
      deleted_at = NULL
  RETURNING rut INTO v_rut;

  -- Upsert en la tabla de rol asesor
  INSERT INTO app.advisors (rut, deleted_at)
  VALUES (v_rut, NULL)
  ON CONFLICT (rut) DO UPDATE
  SET deleted_at = NULL;

  RETURN (
    SELECT row_to_json(a)
    FROM (
      SELECT e.rut, e.name, e.is_company AS "isCompany",
             e.created_at AS "createdAt", e.updated_at AS "updatedAt"
      FROM app.entities e
      INNER JOIN app.advisors ad ON e.rut = ad.rut
      WHERE e.rut = v_rut AND e.deleted_at IS NULL AND ad.deleted_at IS NULL
    ) a
  );
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION app.advisor_delete(p_rut VARCHAR)
RETURNS JSON AS $$
  UPDATE app.advisors SET deleted_at = NOW() WHERE rut = p_rut AND deleted_at IS NULL;

  SELECT COALESCE(json_agg(row_to_json(a)), '[]')
  FROM (
    SELECT e.rut, e.name, e.is_company AS "isCompany",
           e.created_at AS "createdAt", e.updated_at AS "updatedAt"
    FROM app.entities e
    INNER JOIN app.advisors ad ON e.rut = ad.rut
    WHERE e.deleted_at IS NULL AND ad.deleted_at IS NULL
    ORDER BY e.name
  ) a;
$$ LANGUAGE SQL;
