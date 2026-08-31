'use client';

import { useParams } from 'next/navigation';
import { RequestDetails } from '@/components/requests/request-details';

export default function RequestDetailsPage() {
  const params = useParams();
  const requestId = params.id as string;

  return <RequestDetails requestId={requestId} />;
}