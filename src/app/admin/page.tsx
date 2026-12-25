import Overview from './overview';

// A layout's title template doesn't apply to the page in its own segment.
export const metadata = { title: { absolute: 'Overview · Studio console | Siftspan' } };

export default function ConsoleOverviewPage() {
  return <Overview />;
}
