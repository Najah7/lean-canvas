package postgres

import (
	"context"
	"strings"

	"github.com/exaring/otelpgx"
	"github.com/jackc/pgx/v5"
)

// Query parameters stay unrecorded, which is the default, because they hold emails and password hashes.
func newTracer() pgx.QueryTracer {
	return otelpgx.NewTracer(otelpgx.WithSpanNameCtxFunc(queryName))
}

// Named as in sqlc, because the operation alone, such as SELECT, does not tell the queries apart.
func queryName(ctx context.Context, sql string) string {
	if annotation, ok := strings.CutPrefix(sql, "-- name: "); ok {
		name, _, _ := strings.Cut(annotation, " ")
		return name
	}
	return otelpgx.SQLOperationName(ctx, sql)
}
