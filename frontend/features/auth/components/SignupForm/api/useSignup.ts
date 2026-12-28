import { usePostSignup } from "@/generated/orval/endpoints/auth/auth";
import type { SignupValues } from "@/features/auth/models/credentials";

export type SignupFailure = "emailTaken" | "requestFailed";

type Options = {
  onFailure: (failure: SignupFailure) => void;
};

export function useSignup({ onFailure }: Options) {
  const { mutateAsync } = usePostSignup({
    mutation: {
      onError: (error) => onFailure(error.status === 409 ? "emailTaken" : "requestFailed"),
    },
  });
  return ({ email, password }: SignupValues) => mutateAsync({ data: { email, password } });
}
