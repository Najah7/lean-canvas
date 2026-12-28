package auth

import "context"

type GetUserUseCase struct {
	store Store
}

func NewGetUserUseCase(store Store) *GetUserUseCase {
	return &GetUserUseCase{store: store}
}

func (uc *GetUserUseCase) Execute(ctx context.Context, userID string) (User, error) {
	return uc.store.Users().FindByID(ctx, userID)
}
