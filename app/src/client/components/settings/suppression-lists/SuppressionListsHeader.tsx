"use client";

import { FC } from "react";

export const SuppressionListsHeader: FC = () => {
  return (
    <div className="mb-8">
      <div className="card-gradient overflow-hidden rounded-md p-6">
        <div className="flex flex-col gap-4">
          <div>
            <h2 className="text-lg font-medium text-white">
              Suppression Lists
            </h2>
          </div>
        </div>
      </div>
    </div>
  );
};
