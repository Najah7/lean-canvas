CREATE TABLE canvas_block_types (
    key        text     PRIMARY KEY,
    parent_key text     REFERENCES canvas_block_types (key),
    number     smallint UNIQUE,
    name       text     NOT NULL,
    prompt     text,
    guide      text,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    -- Blocks are numbered and sub fields are not.
    CHECK ((parent_key IS NULL) = (number IS NOT NULL))
);

CREATE TABLE canvases (
    id             text        PRIMARY KEY,
    owner_id       text        NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    title          text        NOT NULL CHECK (char_length(title) <= 100),
    frame          text        NOT NULL CHECK (frame IN ('walnut', 'gold', 'oak')),
    created_at     timestamptz NOT NULL DEFAULT now(),
    updated_at     timestamptz NOT NULL DEFAULT now(),
    last_opened_at timestamptz NOT NULL DEFAULT now(),
    deleted_at     timestamptz,
    -- NULL while the canvas is not shared. Kept readable, so that the owner can copy the link again.
    share_token    text        UNIQUE
);

CREATE TABLE canvas_blocks (
    canvas_id      text        NOT NULL REFERENCES canvases (id) ON DELETE CASCADE,
    block_type_key text        NOT NULL REFERENCES canvas_block_types (key),
    -- The keys listed here are the sub fields.
    content        text        NOT NULL CHECK (char_length(content) <= CASE
        WHEN block_type_key IN ('existingAlternatives', 'earlyAdopters', 'highLevelConcept') THEN 150
        ELSE 500
    END),
    created_at     timestamptz NOT NULL DEFAULT now(),
    updated_at     timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (canvas_id, block_type_key)
);

CREATE TABLE canvas_revisions (
    id               text        PRIMARY KEY,
    canvas_id        text        NOT NULL REFERENCES canvases (id) ON DELETE CASCADE,
    title            text        NOT NULL CHECK (char_length(title) <= 100),
    frame            text        NOT NULL CHECK (frame IN ('walnut', 'gold', 'oak')),
    -- Set on the revision a revert made.
    restored_from_id text        REFERENCES canvas_revisions (id) ON DELETE SET NULL,
    created_at       timestamptz NOT NULL DEFAULT now(),
    updated_at       timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE canvas_revision_blocks (
    revision_id    text        NOT NULL REFERENCES canvas_revisions (id) ON DELETE CASCADE,
    block_type_key text        NOT NULL REFERENCES canvas_block_types (key),
    -- The keys listed here are the sub fields.
    content        text        NOT NULL CHECK (char_length(content) <= CASE
        WHEN block_type_key IN ('existingAlternatives', 'earlyAdopters', 'highLevelConcept') THEN 150
        ELSE 500
    END),
    created_at     timestamptz NOT NULL DEFAULT now(),
    updated_at     timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (revision_id, block_type_key)
);

-- PostgreSQL does not index foreign keys, and cascading deletes would scan the whole table.
-- The keys referencing canvas_block_types are left out, because block types are master data that is rarely deleted.
CREATE INDEX canvases_owner_id_idx ON canvases (owner_id);
CREATE INDEX canvas_revisions_canvas_id_idx ON canvas_revisions (canvas_id);

-- One for each order of the list, so that a page is read from where the previous one ended.
CREATE INDEX canvases_owner_id_last_opened_at_idx ON canvases (owner_id, last_opened_at DESC, id DESC)
    WHERE deleted_at IS NULL;
-- Blank titles come last. The expression must match the one of the query.
CREATE INDEX canvases_owner_id_title_idx ON canvases (owner_id, (btrim(title, E' \t\n\r\u3000') = ''), title COLLATE "ja-x-icu", id)
    WHERE deleted_at IS NULL;

CREATE TRIGGER canvas_block_types_set_timestamps
    BEFORE UPDATE ON canvas_block_types
    FOR EACH ROW EXECUTE FUNCTION set_timestamps();

-- Opening, deleting and restoring a canvas do not edit it, so they must leave updated_at alone.
CREATE TRIGGER canvases_set_timestamps
    BEFORE UPDATE OF title, frame ON canvases
    FOR EACH ROW EXECUTE FUNCTION set_timestamps();

CREATE TRIGGER canvas_blocks_set_timestamps
    BEFORE UPDATE ON canvas_blocks
    FOR EACH ROW EXECUTE FUNCTION set_timestamps();

CREATE TRIGGER canvas_revisions_set_timestamps
    BEFORE UPDATE ON canvas_revisions
    FOR EACH ROW EXECUTE FUNCTION set_timestamps();

CREATE TRIGGER canvas_revision_blocks_set_timestamps
    BEFORE UPDATE ON canvas_revision_blocks
    FOR EACH ROW EXECUTE FUNCTION set_timestamps();

-- The keys must match BlockKey and SubFieldKey in the frontend.
INSERT INTO canvas_block_types (key, number, name, prompt, guide)
VALUES
    ('problem', 1, '課題', 'だれが、何に困っている？', 'だれが、どんなことで困っている？ いまは何でしのいでいる？'),
    ('customerSegments', 2, '顧客セグメント', 'いちばん助けたいのは誰？', 'いちばん助けたいのは誰？ 最初に使ってくれそうな人は？'),
    ('uniqueValueProposition', 3, '独自の価値提案', 'いままでと何が違う？', 'いままでのやり方と、何がはっきり違う？'),
    ('solution', 4, 'ソリューション', '最初に効く一手は？', 'その困りごとに、最初に効く一手は？'),
    ('channels', 5, 'チャネル', 'どこで出会う？', 'その人と、どこで出会う？'),
    ('revenueStreams', 6, '収益の流れ', '誰が、何に、いくら払う？', '誰が、何に、いくら払う？'),
    ('costStructure', 7, 'コスト構造', '続けるのに何がかかる？', '続けるために、何にいくらかかる？'),
    ('keyMetrics', 8, '主要指標', 'どの数字を見る？', 'うまくいっていると、どの数字でわかる？'),
    ('unfairAdvantage', 9, '圧倒的な優位性', '自分たちだけが持つものは？', '自分たちだけが持っているものは？ 経験、つながり、データなど。');

INSERT INTO canvas_block_types (key, parent_key, name)
VALUES
    ('existingAlternatives', 'problem', '既存の代替品'),
    ('earlyAdopters', 'customerSegments', 'アーリーアダプター'),
    ('highLevelConcept', 'uniqueValueProposition', 'ハイレベルコンセプト');
