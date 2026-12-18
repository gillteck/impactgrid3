import type { PageDocument } from "@/lib/cms/model";
export function VersionCompare({
  current,
  previous,
}: {
  current: PageDocument;
  previous: PageDocument;
}) {
  const before = JSON.stringify(previous, null, 2).split("\n");
  const after = JSON.stringify(current, null, 2).split("\n");
  return (
    <div className="admin-version-compare">
      <div>
        <h3>Saved version</h3>
        <pre>
          {before.map((line, i) => (
            <span key={i} className={line !== after[i] ? "version-changed" : ""}>
              {line}
              {"\n"}
            </span>
          ))}
        </pre>
      </div>
      <div>
        <h3>Current draft</h3>
        <pre>
          {after.map((line, i) => (
            <span key={i} className={line !== before[i] ? "version-changed" : ""}>
              {line}
              {"\n"}
            </span>
          ))}
        </pre>
      </div>
    </div>
  );
}
