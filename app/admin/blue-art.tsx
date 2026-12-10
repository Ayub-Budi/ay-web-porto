const shapeClass = "absolute rotate-[-36deg] rounded-[47%] bg-[linear-gradient(125deg,#101555_15%,#2742c4_52%,#309ee2_76%,#182b9e_94%)] shadow-[inset_-24px_-20px_65px_#0a144b85,0_20px_65px_#080e5870]";

export function BlueArt() {
  return (
    <div
      className="pointer-events-none absolute inset-0 -z-10 overflow-hidden bg-[radial-gradient(ellipse_at_74%_66%,#279ddd_0%,transparent_35%),linear-gradient(152deg,#101b60_12%,#192dae_48%,#075db1_100%)]"
      aria-hidden="true"
    >
      <div className={`${shapeClass} [inset:-55%_18%_52%_-56%]`} />
      <div className={`${shapeClass} [inset:42%_-39%_-54%_24%]`} />
    </div>
  );
}
