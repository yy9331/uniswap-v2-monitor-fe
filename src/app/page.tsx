'use client';

import { ApolloProvider } from '@apollo/client';
import client from '@/lib/apollo-client';
import EthUsdtMonitor from '@/components/EthUsdtMonitor';

export default function Home() {
  return (
    <ApolloProvider client={client}>
      <EthUsdtMonitor />
    </ApolloProvider>
  );
}
