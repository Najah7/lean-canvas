"use client";

import { useState } from "react";
import { CanvasList } from "@/features/canvas/components/CanvasList";
import type { ViewStorage } from "@/features/canvas/components/CanvasList/viewStorage";
import { EXAMPLE_ENTRIES } from "./data";
import { createExampleRepository } from "./repository";

// Trying out the example must not change what the real list remembers.
const forgetfulViewStorage: ViewStorage = { load: () => "picture", save: () => {} };
const openExample = () => "/canvas/example";

export function ExampleCanvasList() {
  const [repository] = useState(() => createExampleRepository(EXAMPLE_ENTRIES));

  return <CanvasList repository={repository} viewStorage={forgetfulViewStorage} getOpenHref={openExample} />;
}
