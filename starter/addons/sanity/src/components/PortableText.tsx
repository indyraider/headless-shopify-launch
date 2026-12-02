/* A small Portable Text renderer: paragraphs, h2/h3, quotes, bullet and numbered lists, bold, italic, links.
   Anything else renders as a paragraph. Add @portabletext/react if you need images or custom blocks. */

type Span = { _type: 'span'; text: string; marks?: string[] };
export type Block = {
  _key?: string; _type: string; style?: string; listItem?: 'bullet' | 'number';
  children?: Span[]; markDefs?: { _key: string; _type: string; href?: string }[];
};

function Inline({ block }: { block: Block }) {
  return (
    <>
      {(block.children ?? []).map((s, i) => {
        let node: React.ReactNode = s.text;
        for (const m of s.marks ?? []) {
          if (m === 'strong') node = <strong>{node}</strong>;
          else if (m === 'em') node = <em>{node}</em>;
          else {
            const def = block.markDefs?.find((d) => d._key === m);
            /* Only http(s), mailto and relative links: a javascript: href in CMS content must not become a link. */
            if (def?.href && /^(https?:|mailto:|\/)/i.test(def.href)) node = <a href={def.href} className="underline">{node}</a>;
          }
        }
        return <span key={i}>{node}</span>;
      })}
    </>
  );
}

export function PortableText({ value }: { value: Block[] | null | undefined }) {
  const out: React.ReactNode[] = [];
  const blocks = value ?? [];
  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i];
    if (b._type !== 'block') continue;
    if (b.listItem) {
      const items: Block[] = [];
      const kind = b.listItem;
      while (i < blocks.length && blocks[i].listItem === kind) items.push(blocks[i++]);
      i--;
      const List = kind === 'number' ? 'ol' : 'ul';
      out.push(
        <List key={i} className={`my-4 pl-6 ${kind === 'number' ? 'list-decimal' : 'list-disc'}`}>
          {items.map((it, j) => <li key={j}><Inline block={it} /></li>)}
        </List>,
      );
    } else if (b.style === 'h2') out.push(<h2 key={i} className="mt-8 text-2xl font-semibold"><Inline block={b} /></h2>);
    else if (b.style === 'h3') out.push(<h3 key={i} className="mt-6 text-xl font-semibold"><Inline block={b} /></h3>);
    else if (b.style === 'blockquote') out.push(<blockquote key={i} className="my-4 border-l-2 border-neutral-300 pl-4"><Inline block={b} /></blockquote>);
    else out.push(<p key={i} className="my-4"><Inline block={b} /></p>);
  }
  return <div>{out}</div>;
}
