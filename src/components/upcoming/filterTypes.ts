// Copyright (c) 2026 Md. Mehadi Hasan
// SPDX-License-Identifier: AGPL-3.0-only
// Additional terms under AGPL-3.0 Section 7 apply; see the NOTICE file.

import { Genre } from "@/types/movie";
import { UpcomingFilters } from "@/hooks/upcoming/useUpcomingFilters";

export type ProviderOption = { id: number; name: string };

export type FilterBarProps = {
  filters: UpcomingFilters;
  genres: Genre[];
  providerOptions: ProviderOption[];
  providerLabel: string;
};
