import { Banner } from "@plugmatica/ui-kit";

/** Minimal, static information without an intrusive announcement. */
export default function BannerNeutralDemo() {
  return (
    <Banner
      title="Workspace notice"
      description="The next maintenance window is shown on the service status page."
    />
  );
}
