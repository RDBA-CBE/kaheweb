import Link from "next/link";

export default function OtherEnquiries({ data, insideContainer = false }) {
  if (!data?.visible && !data?.items?.length && !data?.content?.length) {
    return null;
  }
  if (data?.visible === false) return null;

  const lines = data?.content?.length ? data.content : data?.items || [];

  const inner = (
    <div className={insideContainer ? "mt--30" : ""}>
      <h4 className="mb-3">{data.title}</h4>
      {lines.map((item, index) => {
        const href = item.url || item.btnLink || "#";
        const linkLabel = item.linkText || item.btn || item.title;
        const prefixText = item.text || item.content || "";

        return (
          <p key={item.id ?? index} className="mb-2">
            {prefixText}{" "}
            <Link href={href} className="kahe-inline-link">
              {linkLabel}
            </Link>
            {item.suffix !== undefined ? item.suffix : " page."}
          </p>
        );
      })}
    </div>
  );

  if (insideContainer) return inner;

  return (
    <section className="section-wid py-5">
      {inner}
    </section>
  );
}
