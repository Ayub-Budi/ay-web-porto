import { useId, type ReactNode } from "react";
import { ComingSoonBadge } from "./coming-soon-badge";
import { Icon } from "./icon";
import { Panel } from "./panel";

export function ComingSoonCard({
  title,
  description,
  icon,
  preview,
}: {
  title: string;
  description: string;
  icon?: string;
  preview?: ReactNode;
}) {
  const titleId = useId();

  return (
    <Panel aria-labelledby={titleId} className="@container p-5 sm:p-6">
      <div className="flex h-full min-h-40 flex-col gap-5 @lg:flex-row @lg:items-center @lg:justify-between">
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <ComingSoonBadge />
            {icon && (
              <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-indigo-50 text-lg text-admin-accent">
                <Icon name={icon} />
              </span>
            )}
          </div>
          <h2 id={titleId} className="mt-3 text-xl font-bold tracking-tight">{title}</h2>
          <p className="mt-2 max-w-[36ch] text-sm leading-relaxed text-admin-muted">{description}</p>
        </div>
        {preview && (
          <div aria-hidden="true" className="min-w-0 @lg:w-[44%] @lg:shrink-0">
            {preview}
          </div>
        )}
      </div>
    </Panel>
  );
}
