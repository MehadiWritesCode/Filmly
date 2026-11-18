"use client";

// Copyright (c) 2026 Md. Mehadi Hasan
// SPDX-License-Identifier: AGPL-3.0-only
// Additional terms under AGPL-3.0 Section 7 apply; see the NOTICE file.

import Link from "next/link";
import Image from "next/image";
import { ListItem } from "@/types/library";
import { IMAGE_BASE_URL, POSTER_SIZES } from "@/lib/constants";

interface ComingSoonSectionProps {
  upcomingItems: ListItem[];
  daysUntil: (dateStr: string) => number;
  notifStatus: NotificationPermission | "unsupported";
  requestNotificationPermission: () => void;
}

export default function ComingSoonSection({
  upcomingItems,
  daysUntil,
  notifStatus,
  requestNotificationPermission,
}: ComingSoonSectionProps) {
  if (upcomingItems.length === 0) return null;

  return (
    <section className="mb-10">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-sm font-semibold text-gray-300 flex items-center gap-1.5">
          🔔 Coming soon
        </h2>
        {notifStatus !== "unsupported" && notifStatus !== "granted" && (
          <button
            onClick={requestNotificationPermission}
            className="text-xs text-violet-400 hover:text-violet-300"
          >
            Enable release alerts
          </button>
        )}
        {notifStatus === "granted" && (
          <span className="text-xs text-gray-500">
            Alerts on while this tab is open
          </span>
        )}
      </div>
      <div className="flex gap-3 overflow-x-auto pb-2 -mx-1 px-1">
        {upcomingItems.map((i) => {
          const days = daysUntil(i.release_date!);
          const label =
            days === 0 ? "Today" : days === 1 ? "Tomorrow" : `${days}d`;
          return (
            <Link
              key={i.id}
              href={`/${i.media_type === "movie" ? "movies" : "tv"}/${i.media_id}`}
              className="flex-shrink-0 w-28"
            >
              <div className="relative rounded-xl overflow-hidden bg-white/[0.06] border border-white/10 aspect-[2/3]">
                {i.poster_path ? (
                  <Image
                    src={`${IMAGE_BASE_URL}/${POSTER_SIZES.medium}${i.poster_path}`}
                    alt={i.title}
                    fill
                    className="object-cover"
                    sizes="112px"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-2xl">
                    {i.media_type === "movie" ? "🎬" : "📺"}
                  </div>
                )}
                <span className="absolute bottom-0 inset-x-0 text-[10px] font-semibold text-center py-1 bg-black/70 text-amber-300">
                  {label}
                </span>
              </div>
              <p className="text-xs mt-1 truncate">{i.title}</p>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
