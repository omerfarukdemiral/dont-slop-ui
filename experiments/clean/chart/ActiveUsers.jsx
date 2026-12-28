import { CartesianGrid, Legend, Line, LineChart, Tooltip, XAxis, YAxis } from 'recharts';

export function ActiveUsers({ weeks }) {
  return (
    <section className="card">
      <h2>📈 Line chart of weekly active users</h2>
      <p>Each point represents one week. Hover for details.</p>
      <LineChart data={weeks} width={720} height={320}>
        <CartesianGrid stroke="#333" strokeWidth={2} />
        <XAxis dataKey="week" />
        <YAxis />
        <Tooltip />
        <Legend />
        <Line type="monotone" dataKey="web" name="Web" stroke="#1d4ed8" strokeWidth={2} />
        <Line type="monotone" dataKey="mobile" name="Mobile" stroke="#b45309" strokeWidth={2} />
      </LineChart>
    </section>
  );
}
