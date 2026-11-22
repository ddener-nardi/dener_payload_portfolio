import { approachCopy, approachTechnologyRows } from "@/lib/approach-data";
import type { PortfolioPage } from "@/lib/types";
import { ApproachFilm } from "./ApproachFilm";

type ApproachBlock = Extract<
  PortfolioPage["layout"][number],
  { blockType: "approach" }
>;

export function ApproachSection({
  block,
  managedAnchor = false,
}: {
  block: ApproachBlock;
  managedAnchor?: boolean;
}) {
  const copy = approachCopy(block.eyebrow, block.title, block.body);
  const rows = approachTechnologyRows(block.technologies);
  const titleId = `${block.anchor}-title`;

  return (
    <ApproachFilm anchor={block.anchor} managedAnchor={managedAnchor}>
      <div className="approach-copy">
        <p className="approach-eyebrow">{copy.eyebrow}</p>
        <h2 id={titleId}>{copy.title}</h2>
        <div className="approach-body">
          {copy.paragraphs.map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}
        </div>
      </div>
      {rows.length > 0 && (
        <div className="approach-stack">
          <h3>Tecnologias</h3>
          <dl>
            {rows.map(({ role, stack, description }) => (
              <div key={role}>
                <dt>{role}</dt>
                <dd className="approach-tools">{stack}</dd>
                {description && <dd>{description}</dd>}
              </div>
            ))}
          </dl>
        </div>
      )}
    </ApproachFilm>
  );
}
