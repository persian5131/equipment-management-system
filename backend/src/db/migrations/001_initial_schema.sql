-- 設備管理システム 初期スキーマ
-- Migration: 001_initial_schema.sql

BEGIN;

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE users (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name          VARCHAR(100) NOT NULL,
  email         VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  level         SMALLINT NOT NULL CHECK (level IN (1, 2, 3)),
  department    VARCHAR(100),
  is_active     BOOLEAN DEFAULT true,
  created_at    TIMESTAMPTZ DEFAULT NOW(),
  updated_at    TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE factories (
  id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name       VARCHAR(100) NOT NULL,
  location   VARCHAR(255),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE processes (
  id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  factory_id UUID NOT NULL REFERENCES factories(id) ON DELETE CASCADE,
  name       VARCHAR(100) NOT NULL,
  sort_order INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE equipment (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  factory_id   UUID NOT NULL REFERENCES factories(id),
  process_id   UUID REFERENCES processes(id),
  code         VARCHAR(50) UNIQUE NOT NULL,
  name         VARCHAR(200) NOT NULL,
  maker        VARCHAR(100),
  model        VARCHAR(100),
  installed_at DATE,
  status       VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active','inactive','retired')),
  notes        TEXT,
  created_at   TIMESTAMPTZ DEFAULT NOW(),
  updated_at   TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE equipment_attachments (
  id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  equipment_id        UUID NOT NULL REFERENCES equipment(id) ON DELETE CASCADE,
  linked_equipment_id UUID NOT NULL REFERENCES equipment(id) ON DELETE CASCADE,
  relation_type       VARCHAR(50) DEFAULT 'attachment',
  UNIQUE (equipment_id, linked_equipment_id)
);

CREATE TABLE consumables (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  equipment_id UUID NOT NULL REFERENCES equipment(id) ON DELETE CASCADE,
  name         VARCHAR(200) NOT NULL,
  part_number  VARCHAR(100),
  stock_qty    INT DEFAULT 0,
  unit         VARCHAR(20) DEFAULT '個',
  notes        TEXT,
  created_at   TIMESTAMPTZ DEFAULT NOW(),
  updated_at   TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE repair_requests (
  id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  equipment_id     UUID NOT NULL REFERENCES equipment(id),
  requester_id     UUID NOT NULL REFERENCES users(id),
  approver_id      UUID REFERENCES users(id),
  assignee_id      UUID REFERENCES users(id),
  title            VARCHAR(300) NOT NULL,
  description      TEXT,
  status           VARCHAR(20) DEFAULT 'pending'
                     CHECK (status IN ('pending','approved','in_progress','on_hold','complete','monitoring')),
  sub_status       VARCHAR(50)
                     CHECK (sub_status IN ('waiting_parts','waiting_maker','scheduling','other')),
  urgency          VARCHAR(10) DEFAULT 'medium'
                     CHECK (urgency IN ('high','medium','low')),
  is_operable      BOOLEAN DEFAULT true,
  approver_comment TEXT,
  requested_at     TIMESTAMPTZ DEFAULT NOW(),
  approved_at      TIMESTAMPTZ,
  updated_at       TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE repair_works (
  id                       UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  request_id               UUID NOT NULL REFERENCES repair_requests(id) ON DELETE CASCADE,
  worker_id                UUID NOT NULL REFERENCES users(id),
  work_date                DATE,
  work_minutes             INT DEFAULT 0,
  maker_minutes            INT DEFAULT 0,
  downtime_minutes         INT DEFAULT 0,
  action_taken             TEXT,
  countermeasure           TEXT,
  needs_horizontal_rollout BOOLEAN DEFAULT false,
  created_at               TIMESTAMPTZ DEFAULT NOW(),
  updated_at               TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE work_consumables (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  work_id       UUID NOT NULL REFERENCES repair_works(id) ON DELETE CASCADE,
  consumable_id UUID NOT NULL REFERENCES consumables(id),
  qty_used      INT NOT NULL DEFAULT 1
);

CREATE TABLE custom_fields (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  entity_type VARCHAR(50) NOT NULL CHECK (entity_type IN ('equipment','repair_request','repair_work')),
  field_name  VARCHAR(100) NOT NULL,
  field_type  VARCHAR(20) NOT NULL CHECK (field_type IN ('text','number','date','select','boolean')),
  options     JSONB,
  required    BOOLEAN DEFAULT false,
  sort_order  INT DEFAULT 0,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE custom_field_values (
  id        UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  field_id  UUID NOT NULL REFERENCES custom_fields(id) ON DELETE CASCADE,
  entity_id UUID NOT NULL,
  value     TEXT,
  UNIQUE (field_id, entity_id)
);

CREATE INDEX idx_equipment_factory   ON equipment(factory_id);
CREATE INDEX idx_equipment_process   ON equipment(process_id);
CREATE INDEX idx_equipment_code      ON equipment(code);
CREATE INDEX idx_repair_req_status   ON repair_requests(status);
CREATE INDEX idx_repair_req_assignee ON repair_requests(assignee_id);
CREATE INDEX idx_repair_req_equip    ON repair_requests(equipment_id);
CREATE INDEX idx_repair_works_req    ON repair_works(request_id);
CREATE INDEX idx_cfv_field_entity    ON custom_field_values(field_id, entity_id);

COMMIT;
