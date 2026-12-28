package canvas

type CanvasPage struct {
	Canvases []CanvasSummary
	// Nil on the last page.
	Next *PageCursor
}

// The summaries hold one more than the limit when another page follows.
func newCanvasPage(summaries []CanvasSummary, query ListQuery) CanvasPage {
	if len(summaries) <= query.Limit {
		return CanvasPage{Canvases: summaries}
	}
	summaries = summaries[:query.Limit]
	last := summaries[len(summaries)-1]
	return CanvasPage{
		Canvases: summaries,
		Next:     &PageCursor{Sort: query.Sort, LastOpenedAt: last.LastOpenedAt, Title: last.Title, ID: last.ID},
	}
}
