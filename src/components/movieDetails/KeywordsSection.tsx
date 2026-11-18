// Copyright (c) 2026 Md. Mehadi Hasan
// SPDX-License-Identifier: AGPL-3.0-only
// Additional terms under AGPL-3.0 Section 7 apply; see the NOTICE file.

import { Keyword } from "@/types/movie";
import SectionHeading from "./SectionHeading";

type Props = {
  keywords: Keyword[];
};

export default function KeywordsSection({ keywords }: Props) {
  if (keywords.length === 0) return null;

  return (
    <section className="pb-16">
      <SectionHeading>Keywords</SectionHeading>
      <div className="flex flex-wrap gap-2">
        {keywords.map((kw) => (
          <span
            key={kw.id}
            className="px-3 py-1.5 rounded-full text-xs font-medium text-gray-300 bg-white/[0.05] border border-white/10"
          >
            #{kw.name}
          </span>
        ))}
      </div>
    </section>
  );
}
