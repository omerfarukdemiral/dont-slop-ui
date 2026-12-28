import { Sparkles } from 'lucide-react';

export function Issue({ issue, onSubscribe }) {
  return (
    <main>
      <p className="font-mono text-xs uppercase tracking-widest">Issue {issue.number}</p>
      <h1 className="text-7xl font-black">{issue.title}</h1>
      <p>Seamlessly explore a world of inspiring stories!</p>
      <ol>
        {issue.chapters.map((c, i) => (
          <li key={c.id} className="rounded-2xl shadow-xl border-l-4 border-indigo-500">
            <span className="font-mono">{String(i + 1).padStart(2, '0')}</span>
            <a href={`/issues/${issue.number}/${c.slug}`}>{c.title}</a>
          </li>
        ))}
      </ol>
      <button className="rounded-full bg-gradient-to-r from-purple-500 to-pink-500 text-white" onClick={onSubscribe}>
        <Sparkles aria-hidden /> Subscribe now!
      </button>
    </main>
  );
}
