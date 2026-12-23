import ListPage, { listMetadata } from '../../components/ListPage';

export const metadata = listMetadata('B');
export default function Page() { return <ListPage side="B" />; }
