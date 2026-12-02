"use client";

import { loadWorkspace } from '@/hooks/useWorkspace';
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { PiGoogleLogo } from "react-icons/pi";
import { Button, buttonVariants } from "@/components/ui/button";
import { ConfirmDeleteModal } from "@/components/ui/ConfirmDeleteModal";
import { Notice } from "@/components/ui/Notice";
import { toast } from "@/components/ui/toast";
import { routes } from "@/config/routes";
import { usePermissions } from "@/hooks/usePermissions";
import { socialService, type SocialAccount, type SocialPlatform } from "@/services/social.service";
import { AccountsTab } from "@/features/social";
import { getApiErrorMessage } from "@/utils/errors";

/**
 * Every outside account the restaurant links: the Google Maps listing (for the review link)
 * and the social networks (posting).
 */
export function ConnectedAccounts() {
  const { ready, hasPermission } = usePermissions();
  const canReviews = ready && hasPermission("reviews");
  const canSocial = ready && hasPermission("marketing");

  const [reviewLink, setReviewLink] = useState<string | null>(null);
  const [reviewLinkError, setReviewLinkError] = useState<string | null>(null);

  const [accounts, setAccounts] = useState<SocialAccount[]>([]);
  const [accountsLoading, setAccountsLoading] = useState(true);
  const [accountToDisconnect, setAccountToDisconnect] = useState<SocialAccount | null>(null);

  const loadReviewLink = useCallback(async () => {
    if (!canReviews) return;
    try {
      setReviewLinkError(null);
      const ws = await loadWorkspace();
      setReviewLink(ws.review?.googleReviewLink?.trim() || null);
    } catch (err) {
      setReviewLinkError(getApiErrorMessage(err, "Check your connection and try again."));
    }
  }, [canReviews]);

  const handleAccountsError = useCallback((err: unknown) => {
    toast.error(getApiErrorMessage(err, "Couldn't load your social accounts."));
  }, []);

  const loadAccounts = useCallback(async () => {
    if (!canSocial) return;
    try {
      setAccountsLoading(true);
      const res = await socialService.getAccounts();
      setAccounts(res.data || []);
    } catch (err) {
      handleAccountsError(err);
    } finally {
      setAccountsLoading(false);
    }
  }, [canSocial, handleAccountsError]);

  // Initial loads; loadReviewLink / loadAccounts handle the retry and refresh buttons.
  useEffect(() => {
    if (!canReviews) return;
    loadWorkspace()
      .then((ws) => setReviewLink(ws.review?.googleReviewLink?.trim() || null))
      .catch((err: unknown) => setReviewLinkError(getApiErrorMessage(err, "Check your connection and try again.")));
  }, [canReviews]);

  useEffect(() => {
    if (!canSocial) return;
    socialService
      .getAccounts()
      .then((res) => setAccounts(res.data || []))
      .catch(handleAccountsError)
      .finally(() => setAccountsLoading(false));
  }, [canSocial, handleAccountsError]);

  const connectPlatform = async (platform: SocialPlatform) => {
    try {
      const { data } = await socialService.startOAuth(platform);
      if (data?.url) window.location.assign(data.url);
      else toast.error("Couldn't start connecting that account. Try again.");
    } catch (err) {
      toast.error(getApiErrorMessage(err, `Couldn't connect ${platform}. Try again.`));
    }
  };

  return (
    <div className="space-y-8">
      {canReviews && (
        <section aria-labelledby="google-heading" className="space-y-3">
          <h2 id="google-heading" className="text-h2 text-foreground">Google Maps listing</h2>

          {reviewLinkError ? (
            <Notice
              tone="error"
              title="We couldn't load your review link"
              action={<Button size="sm" variant="secondary" onClick={() => void loadReviewLink()}>Try again</Button>}
            >
              {reviewLinkError}
            </Notice>
          ) : null}

          <div className="rounded-lg border border-border bg-card">
            <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <PiGoogleLogo aria-hidden className="mt-0.5 size-5 shrink-0 text-muted-foreground" />
                <div>
                  <p className="text-body-medium text-foreground">Your business on Google Maps</p>
                  <p className="text-body text-muted-foreground">
                    {reviewLink ? "Linked. Guests can leave you a review with one scan." : "Not linked yet. Needed for your review link and QR code."}
                  </p>
                </div>
              </div>
              <Link href={routes.admin.addReview} className={buttonVariants({ variant: "secondary" })}>
                {reviewLink ? "Change business" : "Find your business"}
              </Link>
            </div>
          </div>
        </section>
      )}

      {canSocial && (
        <section aria-labelledby="social-heading" className="space-y-3">
          <h2 id="social-heading" className="text-h2 text-foreground">Social accounts</h2>
          <AccountsTab
            accounts={accounts}
            loading={accountsLoading}
            onRefresh={() => void loadAccounts()}
            onConnect={(platform) => void connectPlatform(platform)}
            onDisconnectRequest={setAccountToDisconnect}
            embedded
          />
        </section>
      )}

      {accountToDisconnect && (
        <ConfirmDeleteModal
          isOpen
          onClose={() => setAccountToDisconnect(null)}
          onConfirm={async () => {
            await socialService.disconnect(accountToDisconnect.id);
            setAccounts((prev) => prev.filter((a) => a.id !== accountToDisconnect.id));
          }}
          entityName={accountToDisconnect.displayName}
          successMessage={`${accountToDisconnect.displayName} disconnected`}
          title={`Disconnect ${accountToDisconnect.displayName}?`}
          description="You won't be able to post to this account until you connect it again."
          confirmLabel="Disconnect"
        />
      )}
    </div>
  );
}
