import { getPageSession } from "@/lib/auth/page-session";
import { createApiClient } from "@/lib/api";
import { InstallBanner } from "@/components/pwa/install-banner";
import { CinemaHeader } from "@/components/layout/cinema-header";
import { LaunchRequirementsBanner } from "@/components/launch-requirements-banner";

/**
 * The app's own pages: the header (and the phone's bar) above them. The embeds (`src/app/embed/`) are outside this
 * group, so the server never sends them the header or the overlay frames its buttons load. The URLs are the same: a
 * folder in parentheses is not part of the path.
 */
export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getPageSession("ye-cinema").catch(() => null);
  const api = createApiClient("ye-cinema");
  const launchRequirements = session ? await api.getLaunchRequirements(session.userId) : null;

  return (
    <>
      {session && <CinemaHeader />}
      {session && <LaunchRequirementsBanner appName="Cinema" requirements={launchRequirements} />}
      <main>{children}</main>
      <InstallBanner appName="Cinema" />
    </>
  );
}
