// Copyright (c) 2026 Md. Mehadi Hasan
// SPDX-License-Identifier: AGPL-3.0-only
// Additional terms under AGPL-3.0 Section 7 apply; see the NOTICE file.

import Image from "next/image";
import { IMAGE_BASE_URL } from "@/lib/constants";
import { ProductionCompany } from "@/types/movie";
import SectionHeading from "./SectionHeading";

type Props = {
  companies: ProductionCompany[];
};

export default function ProductionSection({ companies }: Props) {
  if (companies.length === 0) return null;

  return (
    <section className="pb-16">
      <SectionHeading>Production</SectionHeading>
      <div className="flex flex-wrap items-center gap-6">
        {companies.map((company) => (
          <div
            key={company.id}
            className="flex flex-col items-center gap-2 w-24 text-center"
          >
            {company.logo_path ? (
              <div className="relative w-20 h-12 bg-white/90 rounded-lg p-2">
                <Image
                  src={`${IMAGE_BASE_URL}/w200${company.logo_path}`}
                  alt={company.name}
                  fill
                  className="object-contain p-1"
                  sizes="80px"
                />
              </div>
            ) : (
              <div className="w-20 h-12 rounded-lg bg-white/[0.06] border border-white/10 flex items-center justify-center text-lg">
                🏢
              </div>
            )}
            <p className="text-[11px] text-gray-400 truncate w-full">
              {company.name}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
