"use client";

import React from "react";
import { Button } from "@/client/components/ui/button";
import { Upload, Cloud, Briefcase, Users, Globe } from "lucide-react";
import Link from "next/link";

export default function List() {
  return (
    <div className="flex h-full w-full items-center justify-center p-8">
      <div className="w-full max-w-4xl space-y-10 text-center">
        <div className="space-y-4">
          <div className="text-sm text-zinc-400">
            Please select a list from the left sidebar
          </div>
          <div className="h-px bg-gradient-to-r from-transparent via-zinc-700 to-transparent"></div>
        </div>

        <div className="space-y-8">
          <h3 className="text-2xl font-semibold text-white">Quick Actions</h3>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            <Link href="/settings/csv-import/contacts" className="group">
              <Button
                variant="outline"
                className="flex h-32 w-full flex-col items-center justify-center gap-3 rounded-xl border-2 border-zinc-700 bg-gradient-to-br from-zinc-900/80 to-zinc-800/40 transition-all duration-300 hover:border-blue-500/60 hover:from-blue-950/40 hover:to-blue-900/20 group-hover:scale-105 group-hover:shadow-xl group-hover:shadow-blue-500/20">
                <div className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-blue-500/30 bg-blue-500/20 transition-all duration-300 group-hover:border-blue-400/50 group-hover:bg-blue-500/30">
                  <Users className="h-6 w-6 text-blue-400 group-hover:text-blue-300" />
                </div>
                <div className="space-y-1 text-center">
                  <div className="text-sm font-semibold text-white group-hover:text-blue-100">
                    Upload Leads List
                  </div>
                  <div className="text-xs leading-tight text-zinc-400 group-hover:text-blue-300">
                    Import contact data from CSV
                  </div>
                </div>
              </Button>
            </Link>

            <Link href="/settings/csv-import/domains" className="group">
              <Button
                variant="outline"
                className="flex h-32 w-full flex-col items-center justify-center gap-3 rounded-xl border-2 border-zinc-700 bg-gradient-to-br from-zinc-900/80 to-zinc-800/40 transition-all duration-300 hover:border-emerald-500/60 hover:from-emerald-950/40 hover:to-emerald-900/20 group-hover:scale-105 group-hover:shadow-xl group-hover:shadow-emerald-500/20">
                <div className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-emerald-500/30 bg-emerald-500/20 transition-all duration-300 group-hover:border-emerald-400/50 group-hover:bg-emerald-500/30">
                  <Globe className="h-6 w-6 text-emerald-400 group-hover:text-emerald-300" />
                </div>
                <div className="space-y-1 text-center">
                  <div className="text-sm font-semibold text-white group-hover:text-emerald-100">
                    Upload Domains List
                  </div>
                  <div className="text-xs leading-tight text-zinc-400 group-hover:text-emerald-300">
                    Import company domains from CSV
                  </div>
                </div>
              </Button>
            </Link>

            <Link href="/settings/csv-import/linkedin" className="group">
              <Button
                variant="outline"
                className="flex h-32 w-full flex-col items-center justify-center gap-3 rounded-xl border-2 border-zinc-700 bg-gradient-to-br from-zinc-900/80 to-zinc-800/40 transition-all duration-300 hover:border-purple-500/60 hover:from-purple-950/40 hover:to-purple-900/20 group-hover:scale-105 group-hover:shadow-xl group-hover:shadow-purple-500/20">
                <div className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-purple-500/30 bg-purple-500/20 transition-all duration-300 group-hover:border-purple-400/50 group-hover:bg-purple-500/30">
                  <Upload className="h-6 w-6 text-purple-400 group-hover:text-purple-300" />
                </div>
                <div className="space-y-1 text-center">
                  <div className="text-sm font-semibold text-white group-hover:text-purple-100">
                    Upload LinkedIn Leads
                  </div>
                  <div className="text-xs leading-tight text-zinc-400 group-hover:text-purple-300">
                    Import LinkedIn profiles from CSV
                  </div>
                </div>
              </Button>
            </Link>

            <Link href="/settings/salesforce" className="group">
              <Button
                variant="outline"
                className="flex h-32 w-full flex-col items-center justify-center gap-3 rounded-xl border-2 border-zinc-700 bg-gradient-to-br from-zinc-900/80 to-zinc-800/40 transition-all duration-300 hover:border-orange-500/60 hover:from-orange-950/40 hover:to-orange-900/20 group-hover:scale-105 group-hover:shadow-xl group-hover:shadow-orange-500/20">
                <div className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-orange-500/30 bg-orange-500/20 transition-all duration-300 group-hover:border-orange-400/50 group-hover:bg-orange-500/30">
                  <Cloud className="h-6 w-6 text-orange-400 group-hover:text-orange-300" />
                </div>
                <div className="space-y-1 text-center">
                  <div className="text-sm font-semibold text-white group-hover:text-orange-100">
                    Connect Salesforce
                  </div>
                  <div className="text-xs leading-tight text-zinc-400 group-hover:text-orange-300">
                    Sync campaigns and contacts
                  </div>
                </div>
              </Button>
            </Link>

            <Link href="/settings/hubspot" className="group">
              <Button
                variant="outline"
                className="flex h-32 w-full flex-col items-center justify-center gap-3 rounded-xl border-2 border-zinc-700 bg-gradient-to-br from-zinc-900/80 to-zinc-800/40 transition-all duration-300 hover:border-rose-500/60 hover:from-rose-950/40 hover:to-rose-900/20 group-hover:scale-105 group-hover:shadow-xl group-hover:shadow-rose-500/20">
                <div className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-rose-500/30 bg-rose-500/20 transition-all duration-300 group-hover:border-rose-400/50 group-hover:bg-rose-500/30">
                  <Briefcase className="h-6 w-6 text-rose-400 group-hover:text-rose-300" />
                </div>
                <div className="space-y-1 text-center">
                  <div className="text-sm font-semibold text-white group-hover:text-rose-100">
                    Connect Hubspot
                  </div>
                  <div className="text-xs leading-tight text-zinc-400 group-hover:text-rose-300">
                    Import contact lists and data
                  </div>
                </div>
              </Button>
            </Link>
          </div>

          <div className="space-y-2 pt-4 text-center">
            <p className="text-sm text-zinc-500">
              Get started by importing your contacts or connecting your CRM
            </p>
            <p className="text-xs text-zinc-600">
              Choose any option above to begin building your contact lists
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
