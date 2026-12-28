package canvas

import (
	"context"
	"maps"
	"slices"
)

type fakeStore struct {
	canvases  fakeCanvasRepository
	revisions fakeRevisionRepository
}

func (s *fakeStore) Canvases() CanvasRepository { return &s.canvases }

func (s *fakeStore) Revisions() RevisionRepository { return &s.revisions }

func (s *fakeStore) WithinTx(_ context.Context, fn func(Store) error) error {
	canvases, deleted := maps.Clone(s.canvases.canvases), maps.Clone(s.canvases.deleted)
	revisions := slices.Clone(s.revisions.revisions)
	err := fn(s)
	if err != nil {
		s.canvases.canvases, s.canvases.deleted, s.revisions.revisions = canvases, deleted, revisions
	}
	return err
}
