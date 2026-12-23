import ListPage, { listMetadata } from '../../../components/ListPage';

export const metadata = listMetadata('A');
export default function Page() { return <ListPage side="A" />; }
