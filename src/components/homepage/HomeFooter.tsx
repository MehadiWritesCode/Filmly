"use client";

// Copyright (c) 2026 Md. Mehadi Hasan
// SPDX-License-Identifier: AGPL-3.0-only
// Additional terms under AGPL-3.0 Section 7 apply; see the NOTICE file.

interface HomeFooterProps {
  sectionPad: string;
}

export default function HomeFooter({ sectionPad }: HomeFooterProps) {
  return (
    <footer className="border-t border-white/10 mt-20">
      <div className={`${sectionPad} py-16`}>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
          <div>
            <h3 className="text-white font-semibold text-sm mb-4 uppercase tracking-widest text-violet-400">
              About
            </h3>
            <p className="text-gray-400 text-sm leading-relaxed">
              Made with <span className="text-violet-300">🎬</span> for movie
              lovers. Discover, explore, and share your favorite films.
            </p>
          </div>

          <div>
            <h3 className="text-white font-semibold text-sm mb-4 uppercase tracking-widest text-violet-400">
              Creator
            </h3>
            <div className="space-y-2">
              <p className="text-white font-medium text-sm">Md. Mehadi Hasan</p>
              <p className="text-gray-400 text-sm">CSE Student</p>
              <a
                href="mailto:mehedi.hasan.engr@gmail.com"
                className="text-violet-400 hover:text-violet-300 transition-colors text-sm font-medium inline-block"
              >
                mehedi.hasan.engr@gmail.com
              </a>
            </div>
          </div>

          <div>
            <h3 className="text-white font-semibold text-sm mb-4 uppercase tracking-widest text-violet-400">
              Data Source
            </h3>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-to-br from-violet-500 to-violet-600 rounded-md flex items-center justify-center text-white text-xs font-bold">
                TMDB
              </div>
              <div>
                <p className="text-white text-sm font-medium">
                  The Movie Database
                </p>
                <p className="text-gray-400 text-xs">Movie data & metadata</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className={`${sectionPad} py-8 border-t border-white/5`}>
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="text-gray-500 text-xs">
            © 2024 MovieHub. All rights reserved.
          </p>
          <div className="flex gap-6 text-xs">
            <a
              href="#"
              className="text-gray-400 hover:text-violet-400 transition-colors"
            >
              Privacy
            </a>
            <a
              href="#"
              className="text-gray-400 hover:text-violet-400 transition-colors"
            >
              Terms
            </a>
            <a
              href="#"
              className="text-gray-400 hover:text-violet-400 transition-colors"
            >
              Feedback
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
