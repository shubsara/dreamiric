import { useGlobalSearchParams } from "expo-router";
import { useEffect } from "react";

import { setSampleData } from "@/lib/sample-data";

/** Turns sample-data mode on or off when a link carries `lovable-sample-data`. Renders nothing. */
export function SampleDataGate() {
  const params = useGlobalSearchParams<{ "lovable-sample-data"?: string }>();
  const flag = params["lovable-sample-data"];

  useEffect(() => {
    if (flag === "1") setSampleData(true);
    else if (flag === "0") setSampleData(false);
  }, [flag]);

  return null;
}
