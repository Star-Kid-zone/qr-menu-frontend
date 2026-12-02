"use client";

import React from "react";
import { Card, Badge, EmptyState } from "@/components/ui";
import { PiQuestionBold, PiArrowSquareOutBold } from "react-icons/pi";
import type { UserDetailResponse } from "../types";

interface UserFeedbackTabProps {
  detail: UserDetailResponse;
}

/** The tenant's Google place link and the questions & answers on their site. */
export function UserFeedbackTab({ detail }: UserFeedbackTabProps) {
  const primaryWorkspace = detail.workspaces?.[0];

  return (
    <div className="space-y-6 pb-8">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border bg-muted/20 p-4">
        <div>
          <p className="text-caption font-bold text-muted-foreground">Google Place ID</p>
          <p className="mt-0.5 font-mono text-sm font-bold text-foreground">
            {primaryWorkspace?.googlePlaceId || "Not configured"}
          </p>
        </div>
        {primaryWorkspace?.reviewLink && (
          <a
            href={primaryWorkspace.reviewLink}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-xs font-semibold text-foreground hover:text-primary"
          >
            Open Google Review Link <PiArrowSquareOutBold size={13} />
          </a>
        )}
      </div>

      <div>
        <h3 className="mb-3 text-sm font-bold text-foreground">
          Tenant FAQs ({detail.faqs?.length ?? 0})
        </h3>
        {!detail.faqs || detail.faqs.length === 0 ? (
          <EmptyState
            icon={<PiQuestionBold className="size-8" />}
            title="No FAQs Configured"
            description="This tenant has not added any questions & answers."
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {detail.faqs.map((faq) => (
              <Card key={faq.id} className="p-6">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="flex items-center gap-2 text-sm font-bold text-foreground">
                    <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-caption font-bold text-primary">
                      Q
                    </span>
                    {faq.question}
                  </h3>
                  <Badge tone={faq.isVisible ? "success" : "neutral"}>
                    {faq.isVisible ? "Visible" : "Hidden"}
                  </Badge>
                </div>
                <p className="mt-3 pl-8 text-xs leading-relaxed text-muted-foreground">{faq.answer}</p>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
