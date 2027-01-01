-- Without the column a business model canvas would be read as a lean one, which cannot hold its blocks.
DELETE FROM canvases WHERE kind = 'business';
DELETE FROM canvas_block_types WHERE key IN ('keyPartners', 'keyActivities', 'keyResources', 'customerRelationships');
ALTER TABLE canvases DROP COLUMN kind;
