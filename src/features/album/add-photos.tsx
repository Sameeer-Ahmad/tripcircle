"use client";

import { ImagePlus } from "lucide-react";
import { useState } from "react";
import { DropArea } from "@/components/ui/drop-area";
import { uploadPhoto } from "@/features/album/upload-photo";
import { useToast } from "@/hooks/use-toast";
import { useTripPlan } from "@/hooks/use-trip-plan";
import { maxPhotosPerTrip, photoTypes } from "@/lib/photos";
import { connectionProblem, formatCount } from "@/lib/text";

export function AddPhotos() {
  const { id: tripId } = useTripPlan();
  const showToast = useToast();
  const [progress, setProgress] = useState<{
    current: number;
    total: number;
  }>();

  async function addPhotos(files: File[]) {
    let addedCount = 0;
    let lastProblem = "";

    for (const [index, file] of files.entries()) {
      setProgress({ current: index + 1, total: files.length });
      const problem = await uploadPhoto(tripId, file).catch(
        () => connectionProblem,
      );
      if (problem) lastProblem = problem;
      else addedCount++;
    }

    setProgress(undefined);
    const added = `${formatCount(addedCount, "photo")} added.`;
    showToast({
      message: lastProblem ? `${added} ${lastProblem}` : added,
      isError: lastProblem !== "",
    });
  }

  return (
    <DropArea
      multiple
      icon={ImagePlus}
      accept={photoTypes}
      aria-label="Choose photos"
      disabled={progress !== undefined}
      onChoose={addPhotos}
    >
      <div className="min-w-0 flex-1">
        <p aria-live="polite" className="font-semibold">
          {progress ? (
            `Adding ${progress.current} of ${progress.total}...`
          ) : (
            <>
              Choose photos
              <span className="pointer-coarse:hidden"> or drop them here</span>
            </>
          )}
        </p>
        {progress ? (
          <div className="bg-line mt-2 h-2 overflow-hidden rounded-full">
            <div
              style={{ width: `${(progress.current / progress.total) * 100}%` }}
              className="bg-action h-full rounded-full transition-[width] motion-reduce:transition-none"
            />
          </div>
        ) : (
          <p className="text-muted text-sm">
            JPG, PNG or WebP, up to {maxPhotosPerTrip} in a trip
          </p>
        )}
      </div>
    </DropArea>
  );
}
