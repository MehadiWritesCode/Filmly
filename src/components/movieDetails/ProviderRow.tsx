// Copyright (c) 2026 Md. Mehadi Hasan
// SPDX-License-Identifier: AGPL-3.0-only
// Additional terms under AGPL-3.0 Section 7 apply; see the NOTICE file.

import Image from "next/image";
import { IMAGE_BASE_URL } from "@/lib/constants";
import { WatchProviderInfo } from "@/types/movie";

type Props = {
  label: string;
  providers: WatchProviderInfo[];
};

export default function ProviderRow({ label, providers }: Props) {
  if (providers.length === 0) return null;

  return (
    <div>
      <p className="text-gray-500 text-xs uppercase tracking-wide mb-3">
        {label}
      </p>
      <div className="flex flex-wrap gap-4">
        {providers.map((p) => (
          <div
            key={p.provider_id}
            className="flex flex-col items-center gap-1.5 w-16"
          >
            {p.logo_path ? (
              <div className="relative w-12 h-12 rounded-xl overflow-hidden border border-white/10">
                <Image
                  src={`${IMAGE_BASE_URL}/w92${p.logo_path}`}
                  alt={p.provider_name}
                  fill
                  className="object-cover"
                  sizes="48px"
                />
              </div>
            ) : (
              <div className="w-12 h-12 rounded-xl bg-white/[0.06] border border-white/10" />
            )}
            <p className="text-[10px] text-gray-400 text-center truncate w-full">
              {p.provider_name}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
