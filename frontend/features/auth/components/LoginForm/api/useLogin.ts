import { usePostLogin } from "@/generated/orval/endpoints/auth/auth";
import type { LoginValues } from "@/features/auth/models/credentials";

export type LoginFailure = "wrongCredentials" | "requestFailed";

type Options = {
  onSuccess: () => void;
  onFailure: (failure: LoginFailure) => void;
};

export function useLogin({ onSuccess, onFailure }: Options) {
  const { mutateAsync } = usePostLogin({
    mutation: {
      onSuccess: () => onSuccess(),
      onError: (error) => onFailure(error.status === 401 ? "wrongCredentials" : "requestFailed"),
    },
  });
  return (values: LoginValues) => mutateAsync({ data: values });
}
