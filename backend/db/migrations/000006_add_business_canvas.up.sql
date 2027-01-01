-- Set when the canvas is created, and never changed. The default is for the canvases that predate the column.
ALTER TABLE canvases ADD COLUMN kind text NOT NULL DEFAULT 'lean' CHECK (kind IN ('lean', 'business'));

-- The blocks that only a business model canvas has. It shares the other five with a lean canvas, whose rows
-- already hold the numbers 1 to 9, so these take the next ones.
INSERT INTO canvas_block_types (key, number, name, prompt, guide)
VALUES
    ('keyPartners', 10, 'パートナー', 'だれと組む？', 'だれの力を借りる？ 自分たちだけでは難しいことは？'),
    ('keyActivities', 11, '主な活動', '何をし続ける？', '価値を届けるために、欠かせない活動は？'),
    ('keyResources', 12, 'リソース', '何が必要？', '価値を届けるために、必要な人・もの・お金・知識は？'),
    ('customerRelationships', 13, '顧客との関係', 'どう付き合う？', 'お客さんと、どうつながり続ける？');
