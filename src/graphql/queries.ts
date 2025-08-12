import { gql } from '@apollo/client';

// 1. 查询 ETH/USDT 交易对的基本信息
export const GET_ETH_USDT_PAIR = gql`
  query GetEthUsdtPair {
    pairs(
      where: {
        token0_: { symbol: "WETH" }
        token1_: { symbol: "USDT" }
      }
      first: 1
    ) {
      id
      token0 {
        id
        symbol
        name
        decimals
      }
      token1 {
        id
        symbol
        name
        decimals
      }
      reserve0
      reserve1
      reserveUSD
      totalSupply
      token0Price
      token1Price
      volumeUSD
      txCount
      createdAtTimestamp
      createdAtBlockNumber
    }
  }
`;

// 2. 查询 ETH/USDT 的详细信息和统计数据
export const GET_ETH_USDT_DETAILS = gql`
  query GetEthUsdtDetails {
    pairs(
      where: {
        token0_: { symbol: "WETH" }
        token1_: { symbol: "USDT" }
      }
      first: 1
    ) {
      id
      token0 {
        id
        symbol
        name
        decimals
        totalSupply
        volume
        volumeUSD
        txCount
      }
      token1 {
        id
        symbol
        name
        decimals
        totalSupply
        volume
        volumeUSD
        txCount
      }
      reserve0
      reserve1
      reserveUSD
      totalSupply
      token0Price
      token1Price
      volumeUSD
      txCount
      createdAtTimestamp
      createdAtBlockNumber
    }
  }
`;

// 3. 查询 ETH/USDT 的最近交易记录
export const GET_ETH_USDT_SWAPS = gql`
  query GetEthUsdtSwaps($first: Int = 20, $pairAddress: String!) {
    swaps(
      where: {
        pair: $pairAddress
      }
      orderBy: timestamp
      orderDirection: desc
      first: $first
    ) {
      id
      timestamp
      amount0In
      amount0Out
      amount1In
      amount1Out
      amountUSD
      to
      from
      pair {
        id
        token0 {
          symbol
        }
        token1 {
          symbol
        }
      }
    }
  }
`;

// 4. 查询 ETH/USDT 的流动性提供者
export const GET_ETH_USDT_LIQUIDITY_PROVIDERS = gql`
  query GetEthUsdtLiquidityProviders($first: Int = 10, $pairAddress: String!) {
    liquidityPositions(
      where: {
        pair: $pairAddress
      }
      orderBy: liquidityTokenBalance
      orderDirection: desc
      first: $first
    ) {
      id
      liquidityTokenBalance
      user {
        id
      }
      pair {
        id
        token0 {
          symbol
        }
        token1 {
          symbol
        }
        reserveUSD
        totalSupply
      }
    }
  }
`;

// 5. 查询 ETH/USDT 的历史价格数据
export const GET_ETH_USDT_PRICE_HISTORY = gql`
  query GetEthUsdtPriceHistory($first: Int = 100, $pairAddress: String!) {
    swaps(
      where: {
        pair: $pairAddress
      }
      orderBy: timestamp
      orderDirection: desc
      first: $first
    ) {
      id
      timestamp
      amount0In
      amount0Out
      amount1In
      amount1Out
      amountUSD
      pair {
        token0Price
        token1Price
      }
    }
  }
`;

// 6. 查询所有 ETH 相关的交易对（包含 ETH/USDT）
export const GET_ALL_ETH_PAIRS = gql`
  query GetAllEthPairs($first: Int = 20) {
    pairs(
      where: {
        or: [
          { token0_: { symbol: "WETH" } }
          { token1_: { symbol: "WETH" } }
        ]
      }
      orderBy: reserveUSD
      orderDirection: desc
      first: $first
    ) {
      id
      token0 {
        id
        symbol
        name
        decimals
      }
      token1 {
        id
        symbol
        name
        decimals
      }
      reserve0
      reserve1
      reserveUSD
      totalSupply
      token0Price
      token1Price
      volumeUSD
      txCount
      createdAtTimestamp
    }
  }
`;

// 7. 查询 ETH/USDT 的 Mint 和 Burn 事件
export const GET_ETH_USDT_MINTS_BURNS = gql`
  query GetEthUsdtMintsBurns($first: Int = 20, $pairAddress: String!) {
    mints(
      where: {
        pair: $pairAddress
      }
      orderBy: timestamp
      orderDirection: desc
      first: $first
    ) {
      id
      timestamp
      amount0
      amount1
      amountUSD
      to
      from
      pair {
        id
        token0 {
          symbol
        }
        token1 {
          symbol
        }
      }
    }
  }
`;

// 8. 查询 ETH/USDT 的 24 小时交易量
export const GET_ETH_USDT_24H_VOLUME = gql`
  query GetEthUsdt24HVolume($timestamp_gte: BigInt!, $pairAddress: String!) {
    swaps(
      where: {
        pair: $pairAddress
        timestamp_gte: $timestamp_gte
      }
      orderBy: timestamp
      orderDirection: desc
    ) {
      id
      amountUSD
      timestamp
    }
  }
`;

// 9. 查询 ETH/USDT 的 30 天交易量
export const GET_ETH_USDT_30D_VOLUME = gql`
  query GetEthUsdt30DVolume($timestamp_gte: BigInt!, $pairAddress: String!) {
    swaps(
      where: {
        pair: $pairAddress
        timestamp_gte: $timestamp_gte
      }
      orderBy: timestamp
      orderDirection: desc
    ) {
      id
      amountUSD
      timestamp
    }
  }
`;

// 10. 查询 ETH/USDT 的实时价格和流动性
export const GET_ETH_USDT_REALTIME = gql`
  query GetEthUsdtRealtime {
    pairs(
      where: {
        token0_: { symbol: "WETH" }
        token1_: { symbol: "USDT" }
      }
      first: 1
    ) {
      id
      reserve0
      reserve1
      reserveUSD
      token0Price
      token1Price
      volumeUSD
      txCount
      token0 {
        symbol
        decimals
      }
      token1 {
        symbol
        decimals
      }
    }
  }
`;
