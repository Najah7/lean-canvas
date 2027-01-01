package postgres

import (
	"fmt"

	"github.com/Najah7/lean-canvas/backend/internal/canvas"
)

// The keys must match canvas_block_types in the database.
func blockFields(blocks *canvas.Blocks) map[string]*string {
	return map[string]*string{
		"problem":                &blocks.Problem,
		"customerSegments":       &blocks.CustomerSegments,
		"uniqueValueProposition": &blocks.UniqueValueProposition,
		"solution":               &blocks.Solution,
		"channels":               &blocks.Channels,
		"revenueStreams":         &blocks.RevenueStreams,
		"costStructure":          &blocks.CostStructure,
		"keyMetrics":             &blocks.KeyMetrics,
		"unfairAdvantage":        &blocks.UnfairAdvantage,
		"existingAlternatives":   &blocks.ExistingAlternatives,
		"earlyAdopters":          &blocks.EarlyAdopters,
		"highLevelConcept":       &blocks.HighLevelConcept,
		"keyPartners":            &blocks.KeyPartners,
		"keyActivities":          &blocks.KeyActivities,
		"keyResources":           &blocks.KeyResources,
		"customerRelationships":  &blocks.CustomerRelationships,
	}
}

// Empty blocks have no row, so that they do not differ from blocks that were never written.
func blockContents(blocks canvas.Blocks) map[string]string {
	contents := map[string]string{}
	for key, content := range blockFields(&blocks) {
		if *content != "" {
			contents[key] = *content
		}
	}
	return contents
}

func blocksFrom(contents map[string]string) (canvas.Blocks, error) {
	blocks := canvas.Blocks{}
	fields := blockFields(&blocks)
	for key, content := range contents {
		field, ok := fields[key]
		if !ok {
			return canvas.Blocks{}, fmt.Errorf("unknown block type %q", key)
		}
		*field = content
	}
	return blocks, nil
}
