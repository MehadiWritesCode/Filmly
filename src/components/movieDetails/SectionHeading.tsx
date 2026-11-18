// Copyright (c) 2026 Md. Mehadi Hasan
// SPDX-License-Identifier: AGPL-3.0-only
// Additional terms under AGPL-3.0 Section 7 apply; see the NOTICE file.

type Props = {
  children: React.ReactNode;
};

export default function SectionHeading({ children }: Props) {
  return (
    <h2 className="text-2xl font-bold mb-6 bg-gradient-to-r from-violet-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
      {children}
    </h2>
  );
}
