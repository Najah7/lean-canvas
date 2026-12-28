package auth

import "context"

type LogoutUseCase struct {
	store Store
}

func NewLogoutUseCase(store Store) *LogoutUseCase {
	return &LogoutUseCase{store: store}
}

func (uc *LogoutUseCase) Execute(ctx context.Context, sessionID string) error {
	return uc.store.Sessions().Delete(ctx, sessionID)
}
