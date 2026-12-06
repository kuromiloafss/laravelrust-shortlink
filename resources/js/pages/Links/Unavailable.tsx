import { Link2Off } from 'lucide-react';

import PublicMessage from '../../components/PublicMessage';

export default function Unavailable({ title, message }: { title: string; message: string }) {
    return <PublicMessage icon={Link2Off} title={title} message={message} />;
}
