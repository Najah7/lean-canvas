import { zodResolver } from "@hookform/resolvers/zod";
import type { SubmitEvent } from "react";
import { useForm, type DefaultValues, type FieldValues, type SubmitHandler } from "react-hook-form";
import type { z } from "zod";
import { useResetOnHide } from "./useResetOnHide";

export function useZodForm<Input extends FieldValues, Output>(
  schema: z.ZodType<Output, Input>,
  // Must be a stable reference, like the schema.
  defaultValues: DefaultValues<Input>,
) {
  const { register, handleSubmit, reset, formState } = useForm<Input, unknown, Output>({
    resolver: zodResolver(schema),
    defaultValues,
  });
  const { errors, isSubmitting, isSubmitSuccessful } = formState;
  useResetOnHide(reset);

  // Reject in onValid to allow another attempt. Telling the user why is up to the caller.
  const onSubmit = (onValid: SubmitHandler<Output>) => (event: SubmitEvent<HTMLFormElement>) => {
    // The rejection only keeps the form from counting as submitted.
    handleSubmit(onValid)(event).catch(() => {});
  };

  // A submitted form stays locked, so that it cannot be sent again while the next screen loads.
  return { register, errors, locked: isSubmitting || isSubmitSuccessful, onSubmit };
}
