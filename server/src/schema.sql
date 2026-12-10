-- Needs MySQL 8 (JSON columns, recursive queries). Ids are VARCHAR so client-made UUIDs
-- and the seed ids ("p1") both work.
CREATE TABLE IF NOT EXISTS pages (
  id         VARCHAR(100) NOT NULL PRIMARY KEY,
  parent_id  VARCHAR(100) NULL,
  title      VARCHAR(500) NOT NULL DEFAULT '',
  icon       VARCHAR(32)  NULL,
  cover      VARCHAR(2000) NULL,
  font       VARCHAR(20)  NOT NULL DEFAULT 'default',
  small      TINYINT(1)   NOT NULL DEFAULT 0,
  `full`     TINYINT(1)   NOT NULL DEFAULT 0,
  favorite   TINYINT(1)   NOT NULL DEFAULT 0,
  props      JSON NOT NULL,
  blocks     JSON NOT NULL,
  comments   JSON NOT NULL,
  created_at DATETIME(3) NOT NULL,
  updated_at DATETIME(3) NOT NULL,
  INDEX pages_parent_idx (parent_id),
  CONSTRAINT pages_parent_fk FOREIGN KEY (parent_id) REFERENCES pages(id) ON DELETE CASCADE
) DEFAULT CHARSET = utf8mb4;

-- due / day are "YYYY-MM-DD" strings (the client's local day), so no timezone surprises.
CREATE TABLE IF NOT EXISTS tasks (
  id         VARCHAR(100) NOT NULL PRIMARY KEY,
  title      VARCHAR(300) NOT NULL,
  subject    VARCHAR(100) NOT NULL DEFAULT 'General',
  due        VARCHAR(10)  NOT NULL DEFAULT '',
  done       TINYINT(1)   NOT NULL DEFAULT 0,
  created_at DATETIME(3)  NOT NULL
) DEFAULT CHARSET = utf8mb4;

CREATE TABLE IF NOT EXISTS activity (
  `day`   VARCHAR(10) NOT NULL PRIMARY KEY,
  `count` INT NOT NULL DEFAULT 0
) DEFAULT CHARSET = utf8mb4;
