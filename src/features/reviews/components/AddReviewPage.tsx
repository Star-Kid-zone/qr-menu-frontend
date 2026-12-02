"use client";

import React, { useEffect, useRef, useState } from "react";
import { ReactQRCode } from "@lglab/react-qr-code";
import { toast } from "@/components/ui/toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Notice } from "@/components/ui/Notice";
import { PageHeader } from "@/components/ui/PageHeader";
import { PageContainer } from "@/components/ui/PageContainer";
import { Spinner } from "@/components/ui";
import { workspaceService, type GooglePlaceResult } from "@/services/workspace.service";
import { loadWorkspace, invalidateWorkspace } from "@/hooks/useWorkspace";
import { getApiErrorMessage } from "@/utils/errors";
import { PermissionGuard } from "@/components/auth/PermissionGuard";
import {
  PiArrowRightBold,
  PiCheckBold,
  PiCheckCircleFill,
  PiCopyBold,
  PiMagnifyingGlassBold,
  PiMapPinBold,
} from "react-icons/pi";

type View = "loading" | "linked" | "find" | "confirm";

function AddReviewPageContent() {
  const [view, setView] = useState<View>("loading");
  const [reviewLink, setReviewLink] = useState("");
  const [placeQuery, setPlaceQuery] = useState("");
  const [searching, setSearching] = useState(false);
  const [placeResults, setPlaceResults] = useState<GooglePlaceResult[]>([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [selectedPlace, setSelectedPlace] = useState<GooglePlaceResult | null>(null);
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(false);
  const searchRequestRef = useRef(0);

  useEffect(() => {
    let mounted = true;
    loadWorkspace()
      .then((ws) => {
        if (!mounted) return;
        const link = ws.review?.googleReviewLink?.trim() || "";
        setReviewLink(link);
        setView(link ? "linked" : "find");
      })
      .catch((error: unknown) => {
        if (!mounted) return;
        toast.error(getApiErrorMessage(error, "Failed to load review configuration."));
        setView("find");
      });
    return () => {
      mounted = false;
    };
  }, []);

  // Search status follows the typed query; the effect below only runs the debounced request.
  const handlePlaceQueryChange = (value: string) => {
    setPlaceQuery(value);
    if (value.trim().length < 2) {
      setPlaceResults([]);
      setHasSearched(false);
      setSearching(false);
    } else {
      setSearching(true);
    }
  };

  useEffect(() => {
    const trimmed = placeQuery.trim();
    const requestId = ++searchRequestRef.current;
    if (trimmed.length < 2) return;

    const timer = setTimeout(async () => {
      try {
        const res = await workspaceService.searchPlaces(trimmed);
        if (requestId !== searchRequestRef.current) return;
        setPlaceResults(res.data.results);
        setHasSearched(true);
      } catch (error) {
        if (requestId !== searchRequestRef.current) return;
        toast.error(getApiErrorMessage(error, "Failed to search Google Places"));
        setPlaceResults([]);
        setHasSearched(true);
      } finally {
        if (requestId === searchRequestRef.current) setSearching(false);
      }
    }, 350);

    return () => clearTimeout(timer);
  }, [placeQuery]);

  const handleSelectPlace = (place: GooglePlaceResult) => {
    setSelectedPlace(place);
    setView("confirm");
  };

  // Only the place's review link (which carries its place id) is saved. Nothing else is read from Google.
  const handleLink = async () => {
    if (!selectedPlace) return;
    setSaving(true);
    try {
      await workspaceService.updateWorkspace({ review: { googleReviewLink: selectedPlace.reviewLink } });
      invalidateWorkspace();
      setReviewLink(selectedPlace.reviewLink);
      setView("linked");
      toast.success("Business linked");
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Failed to save review link"));
    } finally {
      setSaving(false);
    }
  };

  const handleCopyReviewLink = async () => {
    try {
      await navigator.clipboard.writeText(reviewLink);
      setCopied(true);
      toast.success("Review link copied");
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Failed to copy review link"));
    }
  };

  const startChange = () => {
    setSelectedPlace(null);
    setPlaceQuery("");
    setPlaceResults([]);
    setHasSearched(false);
    setView("find");
  };

  return (
    <PageContainer>
      <PageHeader
        title="Google reviews"
        description="Link your business on Google so guests can leave you a review with one scan."
      />

      {view === "loading" ? (
        <div className="flex min-h-[12rem] items-center justify-center" role="status">
          <Spinner size="md" />
        </div>
      ) : null}

      {view === "find" ? (
        <div className="mx-auto w-full max-w-2xl space-y-4">
          <div className="text-center">
            <h2 className="text-lg font-bold text-foreground">Find your business on Google Maps</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Search for it by name. We save its Google link and make a QR code guests can scan to leave a review.
            </p>
          </div>

          <div className="relative">
            <label htmlFor="place-search" className="sr-only">
              Search your business
            </label>
            <PiMagnifyingGlassBold
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground"
              size={18}
            />
            <Input
              id="place-search"
              value={placeQuery}
              onChange={(e) => handlePlaceQueryChange(e.target.value)}
              placeholder="Business name and city, e.g. The Spice Garden, Chennai"
              className="h-12 pl-11 pr-28 text-base"
              autoComplete="off"
              autoFocus
            />
            {searching ? (
              <span className="absolute right-4 top-1/2 flex -translate-y-1/2 items-center gap-2 text-xs text-muted-foreground">
                <span className="size-3 animate-spin rounded-full border border-muted-foreground border-t-transparent" />
                Searching
              </span>
            ) : null}
          </div>

          <div aria-live="polite">
            {hasSearched && !searching && placeResults.length === 0 ? (
              <p className="rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
                No places found. Try a more specific name or add your city.
              </p>
            ) : placeResults.length > 0 ? (
              <ul className="max-h-[46vh] space-y-2 overflow-y-auto pr-0.5">
                {placeResults.map((place) => (
                  <li key={place.placeId}>
                    <button
                      type="button"
                      onClick={() => handleSelectPlace(place)}
                      className="flex w-full items-center gap-3 rounded-xl border border-border bg-card p-3 text-left transition-colors hover:border-primary/50 hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                        <PiMapPinBold size={16} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-foreground">{place.name}</p>
                        {place.address ? (
                          <p className="truncate text-xs text-muted-foreground">{place.address}</p>
                        ) : null}
                      </div>
                      <PiArrowRightBold size={14} className="shrink-0 text-muted-foreground" aria-hidden />
                    </button>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>

          {reviewLink ? (
            <div className="text-center">
              <Button type="button" variant="ghost" size="sm" onClick={() => setView("linked")}>
                Keep my current business
              </Button>
            </div>
          ) : null}
        </div>
      ) : null}

      {view === "confirm" && selectedPlace ? (
        <div className="mx-auto w-full max-w-xl space-y-4">
          <div className="rounded-xl border border-border bg-card p-6">
            <p className="mb-3 text-overline text-muted-foreground">Is this your business?</p>
            <div className="flex items-start gap-3 rounded-lg border border-primary/20 bg-primary/5 p-4">
              <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <PiMapPinBold size={16} />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold text-foreground">{selectedPlace.name}</p>
                {selectedPlace.address ? (
                  <p className="mt-0.5 text-xs text-muted-foreground">{selectedPlace.address}</p>
                ) : null}
              </div>
            </div>
            {reviewLink && reviewLink !== selectedPlace.reviewLink ? (
              <div className="mt-4">
                <Notice tone="warning" title="This replaces your current business">
                  Your review link and QR code will switch to the business above.
                </Notice>
              </div>
            ) : null}
            <div className="mt-5 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <Button type="button" variant="secondary" onClick={() => setView("find")} disabled={saving}>
                Choose a different one
              </Button>
              <Button type="button" onClick={() => void handleLink()} loading={saving}>
                Link this business
              </Button>
            </div>
          </div>
        </div>
      ) : null}

      {view === "linked" && reviewLink ? (
        <div className="mx-auto w-full max-w-xl space-y-4">
          <div className="rounded-xl border border-border bg-card p-6">
            <div className="flex items-center gap-2">
              <PiCheckCircleFill size={20} className="shrink-0 text-success" aria-hidden />
              <h2 className="text-lg font-bold text-foreground">Your business is linked</h2>
            </div>
            <p className="mt-1 text-sm text-muted-foreground">
              Guests who scan this QR code or open the link land straight on your Google review form.
            </p>

            <div className="mt-5 flex flex-col items-center gap-4 sm:flex-row">
              <div className="size-36 shrink-0 overflow-hidden rounded-lg border border-border bg-white p-1 [&>svg]:block [&>svg]:size-full">
                <ReactQRCode value={reviewLink} size={144} level="M" marginSize={1} />
              </div>
              <div className="flex w-full min-w-0 flex-1 items-center gap-2 rounded-lg border border-border bg-muted/40 p-3">
                <p className="min-w-0 flex-1 truncate text-xs text-foreground">{reviewLink}</p>
                <button
                  type="button"
                  onClick={() => void handleCopyReviewLink()}
                  title="Copy review link"
                  aria-label="Copy review link"
                  className="inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded border border-border bg-card text-foreground transition hover:bg-muted focus-visible:outline-2 focus-visible:outline-primary"
                >
                  {copied ? <PiCheckBold size={12} /> : <PiCopyBold size={12} />}
                </button>
              </div>
            </div>
          </div>

          <div className="flex justify-end">
            <Button type="button" variant="secondary" onClick={startChange}>
              Change business
            </Button>
          </div>
        </div>
      ) : null}
    </PageContainer>
  );
}

export function AddReviewPage() {
  return (
    <PermissionGuard requiredUnit="reviews">
      <AddReviewPageContent />
    </PermissionGuard>
  );
}
