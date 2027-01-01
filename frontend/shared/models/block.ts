// TODO: this types should be generated from the schemas on the backend
export type CanvasKind = "lean" | "business";

export type BlockKey =
  | "problem"
  | "customerSegments"
  | "uniqueValueProposition"
  | "solution"
  | "channels"
  | "revenueStreams"
  | "costStructure"
  | "keyMetrics"
  | "unfairAdvantage"
  | "keyPartners"
  | "keyActivities"
  | "keyResources"
  | "customerRelationships";

export type SubFieldKey = "existingAlternatives" | "earlyAdopters" | "highLevelConcept";

export type BrushColor = "coral" | "yellow" | "blue" | "mint" | "pink" | "lime" | "purple" | "cyan" | "orange";

export type BlockDefinition = {
  key: BlockKey;
  number: number;
  color: BrushColor;
  name: string;
  prompt: string;
  guide: string;
  gridArea: string;
  rows: number;
  sub?: { key: SubFieldKey; label: string; multiline: boolean };
};
