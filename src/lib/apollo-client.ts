import { ApolloClient, createHttpLink, InMemoryCache } from "@apollo/client";
import { setContext } from '@apollo/client/link/context';

// 如果需要授权，使用这个配置
const httpLink = createHttpLink({
    uri: 'https://gateway.thegraph.com/api/subgraphs/id/A3Np3RQbaBA6oKJgiwDJeo5T3zrYfGHPWFYayMwtNDum',
});

const authLink = setContext((_, { headers }) => {
    const token = '028bc282a5b03f3cc4958b145ad272c7'; // 替换为新的 API Key
    
    return {
      headers: {
        ...headers,
        authorization: token ? `Bearer ${token}` : "",
      }
    }
});

const client = new ApolloClient({
    link: authLink.concat(httpLink), // 如果需要授权
    cache: new InMemoryCache(),
});

export default client;