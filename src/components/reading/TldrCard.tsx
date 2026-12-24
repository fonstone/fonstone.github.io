type Props = {
  points: string[];
};

export default function TldrCard({ points }: Props) {
  if (!points.length) return null;

  return (
    <aside aria-label="核心结论" className="sf-tldr mb-8">
      <div className="sf-tldr-title">核心结论</div>
      <ul className="sf-tldr-list">
        {points.map((point, index) => (
          <li key={index}>{point}</li>
        ))}
      </ul>
    </aside>
  );
}
