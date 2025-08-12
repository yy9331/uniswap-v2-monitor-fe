'use client';
import { useQuery } from '@apollo/client';
import { 
  GET_ETH_USDT_PAIR, 
  GET_ETH_USDT_SWAPS, 
  GET_ETH_USDT_24H_VOLUME,
  GET_ETH_USDT_30D_VOLUME 
} from '@/graphql/queries';
import { useEffect, useState } from 'react';

export default function EthUsdtMonitor() {
  const [refreshKey, setRefreshKey] = useState(0);
  
  // // 减少自动刷新频率，避免超出 API 限制
  // useEffect(() => {
  //   const interval = setInterval(() => {
  //     setRefreshKey(prev => prev + 1);
  //   }, 60000); // 改为每60秒刷新一次（原来是30秒）

  //   return () => clearInterval(interval);
  // }, []);

  const { loading, error, data } = useQuery(GET_ETH_USDT_PAIR, {
    fetchPolicy: 'cache-and-network', // 使用缓存减少请求
    notifyOnNetworkStatusChange: true,
    errorPolicy: 'all', // 允许部分错误
  });
  
  // 获取交易对地址
  const pairAddress = data?.pairs?.[0]?.id;
  
  const { data: swapsData, error: swapsError } = useQuery(GET_ETH_USDT_SWAPS, {
    variables: { 
      first: 10, // 减少获取数量，节省 API 调用
      pairAddress: pairAddress || ""
    },
    skip: !pairAddress,
    fetchPolicy: 'cache-and-network',
    notifyOnNetworkStatusChange: true,
    errorPolicy: 'all',
  });
  
  // 计算时间戳
  const now = Math.floor(Date.now() / 1000);
  const oneDayAgo = now - 24 * 60 * 60;
  const thirtyDaysAgo = now - 30 * 24 * 60 * 60;
  
  // 只有当获取到交易对地址时才执行这些查询
  const { data: data24h, error: error24h, loading: loading24h } = useQuery(GET_ETH_USDT_24H_VOLUME, {
    variables: { 
      timestamp_gte: oneDayAgo.toString(),
      pairAddress: pairAddress || ""
    },
    skip: !pairAddress,
    fetchPolicy: 'cache-and-network',
    notifyOnNetworkStatusChange: true,
    errorPolicy: 'all',
  });
  
  const { data: data30d, error: error30d, loading: loading30d } = useQuery(GET_ETH_USDT_30D_VOLUME, {
    variables: { 
      timestamp_gte: thirtyDaysAgo.toString(),
      pairAddress: pairAddress || ""
    },
    skip: !pairAddress,
    fetchPolicy: 'cache-and-network',
    notifyOnNetworkStatusChange: true,
    errorPolicy: 'all',
  });

  // 计算交易量
  const volume24h = data24h?.swaps?.reduce((sum: number, swap: any) => 
    sum + Number(swap.amountUSD), 0) || 0;
  const volume30d = data30d?.swaps?.reduce((sum: number, swap: any) => 
    sum + Number(swap.amountUSD), 0) || 0;

  if (loading) return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-orange-500 mx-auto mb-6"></div>
        <div className="text-2xl text-orange-400 font-semibold mb-2">🔥 加载中...</div>
        <div className="text-gray-400">正在获取 Uniswap 数据</div>
      </div>
    </div>
  )

  if (error) return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black flex items-center justify-center p-8">
      <div className="bg-gradient-to-r from-red-900/20 to-orange-900/20 border border-red-500/30 rounded-xl p-8 backdrop-blur-sm max-w-md w-full">
        <div className="text-center">
          <div className="text-4xl mb-4">🚨</div>
          <h3 className="text-xl font-semibold text-red-400 mb-4">查询错误</h3>
          <p className="text-red-300 mb-4">{error.message}</p>
          <div className="text-sm text-gray-400">
            <p>💡 建议：</p>
            <p>• 检查 API Key 是否有效</p>
            <p>• 考虑升级到付费计划</p>
            <p>• 或联系 The Graph 支持</p>
          </div>
        </div>
      </div>
    </div>
  )

  const pair = data?.pairs?.[0];

  console.log(data.pairs)
  if (!pair) return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black flex items-center justify-center p-8">
      <div className="bg-gradient-to-r from-yellow-900/20 to-orange-900/20 border border-yellow-500/30 rounded-xl p-8 backdrop-blur-sm max-w-md w-full">
        <div className="text-center">
          <div className="text-4xl mb-4">⚠️</div>
          <h3 className="text-xl font-semibold text-yellow-400 mb-4">未找到数据</h3>
          <p className="text-yellow-300">未找到 ETH/USDT 交易对数据</p>
        </div>
      </div>
    </div>
  )
  

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* 页面标题 */}
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold bg-gradient-to-r from-orange-400 via-red-500 to-yellow-400 bg-clip-text text-transparent mb-4">
            🔥 Uniswap V2 ETH/USDT 监控面板 🔥
          </h1>
          <div className="w-24 h-1 bg-gradient-to-r from-orange-400 to-red-500 mx-auto rounded-full mb-4"></div>
          <div className="text-gray-400 text-sm">
            最后更新: {new Date().toLocaleString()} | 
            自动刷新: 每60秒 | 
            交易记录: {swapsData?.swaps?.length || 0} 条
          </div>
          {(error || swapsError || error24h || error30d) && (
            <div className="mt-4 text-red-400 text-sm">
              ⚠️ 部分数据可能因 API 限制而无法获取
            </div>
          )}
        </div>

        {/* 错误信息显示 */}
        {(error24h || error30d || swapsError) && (
          <div className="bg-gradient-to-r from-red-900/20 to-orange-900/20 border border-red-500/30 rounded-xl p-6 backdrop-blur-sm">
            <h3 className="text-lg font-semibold text-red-400 mb-2">查询错误</h3>
            {error24h && <p className="text-red-300">24小时查询错误: {error24h.message}</p>}
            {error30d && <p className="text-red-300">30天查询错误: {error30d.message}</p>}
            {swapsError && <p className="text-red-300">交易查询错误: {swapsError.message}</p>}
            <div className="mt-4 text-sm text-gray-400">
              💡 建议升级到付费 API Key 以获得更好的服务
            </div>
          </div>
        )}

        {/* 主要数据卡片 */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-gradient-to-br from-orange-500/10 to-red-500/10 border border-orange-500/30 rounded-xl p-6 backdrop-blur-sm hover:from-orange-500/20 hover:to-red-500/20 transition-all duration-300">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-medium text-orange-300">总锁仓价值 (TVL)</h3>
              <div className="w-8 h-8 bg-gradient-to-r from-orange-400 to-red-500 rounded-full flex items-center justify-center">
                <span className="text-white text-xs">💰</span>
              </div>
            </div>
            <p className="text-3xl font-bold bg-gradient-to-r from-orange-400 to-red-500 bg-clip-text text-transparent">
              ${Number(pair.reserveUSD).toLocaleString()}
            </p>
          </div>

          <div className="bg-gradient-to-br from-yellow-500/10 to-orange-500/10 border border-yellow-500/30 rounded-xl p-6 backdrop-blur-sm hover:from-yellow-500/20 hover:to-orange-500/20 transition-all duration-300">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-medium text-yellow-300">ETH 价格</h3>
              <div className="w-8 h-8 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full flex items-center justify-center">
                <span className="text-white text-xs">📈</span>
              </div>
            </div>
            <p className="text-3xl font-bold bg-gradient-to-r from-yellow-400 to-orange-500 bg-clip-text text-transparent">
              ${Number(pair.token1Price).toFixed(2)}
            </p>
          </div>

          <div className="bg-gradient-to-br from-red-500/10 to-pink-500/10 border border-red-500/30 rounded-xl p-6 backdrop-blur-sm hover:from-red-500/20 hover:to-pink-500/20 transition-all duration-300">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-medium text-red-300">24小时交易量</h3>
              <div className="w-8 h-8 bg-gradient-to-r from-red-400 to-pink-500 rounded-full flex items-center justify-center">
                <span className="text-white text-xs">🔥</span>
              </div>
            </div>
            <p className="text-3xl font-bold bg-gradient-to-r from-red-400 to-pink-500 bg-clip-text text-transparent">
              ${volume24h.toLocaleString()}
            </p>
            {loading24h && <p className="text-xs text-orange-400 mt-2">加载中...</p>}
            {error24h && <p className="text-xs text-red-400 mt-2">数据获取失败</p>}
          </div>

          <div className="bg-gradient-to-br from-pink-500/10 to-purple-500/10 border border-pink-500/30 rounded-xl p-6 backdrop-blur-sm hover:from-pink-500/20 hover:to-purple-500/20 transition-all duration-300">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-medium text-pink-300">30天交易量</h3>
              <div className="w-8 h-8 bg-gradient-to-r from-pink-400 to-purple-500 rounded-full flex items-center justify-center">
                <span className="text-white text-xs">📊</span>
              </div>
            </div>
            <p className="text-3xl font-bold bg-gradient-to-r from-pink-400 to-purple-500 bg-clip-text text-transparent">
              ${volume30d.toLocaleString()}
            </p>
            {loading30d && <p className="text-xs text-pink-400 mt-2">加载中...</p>}
            {error30d && <p className="text-xs text-red-400 mt-2">数据获取失败</p>}
          </div>
        </div>

        {/* 详细信息 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 border border-gray-700/50 rounded-xl p-6 backdrop-blur-sm">
            <h2 className="text-2xl font-semibold mb-6 text-white flex items-center">
              <span className="mr-3">📋</span>
              交易对详情
            </h2>
            <div className="space-y-4">
              <div className="flex justify-between items-center p-3 bg-gradient-to-r from-orange-500/10 to-red-500/10 rounded-lg border border-orange-500/20">
                <span className="text-gray-300">交易对</span>
                <span className="font-medium text-orange-400">{pair.token0.symbol}/{pair.token1.symbol}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-gradient-to-r from-yellow-500/10 to-orange-500/10 rounded-lg border border-yellow-500/20">
                <span className="text-gray-300">交易对地址</span>
                <span className="font-medium text-yellow-400 text-xs">{pair.id}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-gradient-to-r from-red-500/10 to-pink-500/10 rounded-lg border border-red-500/20">
                <span className="text-gray-300">ETH 储备量</span>
                <span className="font-medium text-red-400">{Number(pair.reserve0).toFixed(4)}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-gradient-to-r from-pink-500/10 to-purple-500/10 rounded-lg border border-pink-500/20">
                <span className="text-gray-300">USDT 储备量</span>
                <span className="font-medium text-pink-400">{Number(pair.reserve1).toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-gradient-to-r from-purple-500/10 to-blue-500/10 rounded-lg border border-purple-500/20">
                <span className="text-gray-300">总供应量</span>
                <span className="font-medium text-purple-400">{Number(pair.totalSupply).toFixed(4)}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-gradient-to-r from-blue-500/10 to-cyan-500/10 rounded-lg border border-blue-500/20">
                <span className="text-gray-300">交易次数</span>
                <span className="font-medium text-blue-400">{Number(pair.txCount).toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-gradient-to-r from-cyan-500/10 to-teal-500/10 rounded-lg border border-cyan-500/20">
                <span className="text-gray-300">创建时间</span>
                <span className="font-medium text-cyan-400">
                  {new Date(Number(pair.createdAtTimestamp) * 1000).toLocaleDateString()}
                </span>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 border border-gray-700/50 rounded-xl p-6 backdrop-blur-sm">
            <h2 className="text-2xl font-semibold mb-6 text-white flex items-center">
              <span className="mr-3">⚡</span>
              最近交易 ({swapsData?.swaps?.length || 0} 条)
            </h2>
            <div className="space-y-3">
              {swapsData?.swaps?.slice(0, 10).map((swap: any, index: number) => (
                <div key={swap.id} className="flex justify-between items-center p-4 bg-gradient-to-r from-gray-700/30 to-gray-800/30 rounded-lg border border-gray-600/30 hover:from-gray-700/50 hover:to-gray-800/50 transition-all duration-300">
                  <div>
                    <p className="font-medium text-lg bg-gradient-to-r from-orange-400 to-red-500 bg-clip-text text-transparent">
                      ${Number(swap.amountUSD).toFixed(2)}
                    </p>
                    <p className="text-sm text-gray-400">
                      {new Date(Number(swap.timestamp) * 1000).toLocaleString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className={`text-sm font-medium ${swap.amount0In > 0 ? 'text-green-400' : 'text-red-400'}`}>
                      {swap.amount0In > 0 ? '🟢 买入 ETH' : '🔴 卖出 ETH'}
                    </p>
                    <p className="text-xs text-gray-500">
                      {swap.to.slice(0, 6)}...{swap.to.slice(-4)}
                    </p>
                  </div>
                </div>
              ))}
              {(!swapsData?.swaps || swapsData.swaps.length === 0) && (
                <div className="text-center py-8 text-gray-400">
                  <div className="text-2xl mb-2">📭</div>
                  <p>暂无交易记录</p>
                  <p className="text-sm">可能是 API 限制或该交易对近期无交易</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* 代币信息 */}
        <div className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 border border-gray-700/50 rounded-xl p-6 backdrop-blur-sm">
          <h2 className="text-2xl font-semibold mb-6 text-white flex items-center">
            <span className="mr-3">🪙</span>
            代币信息
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-gradient-to-r from-orange-500/10 to-red-500/10 rounded-lg p-4 border border-orange-500/20">
              <h3 className="font-medium mb-3 text-orange-300">{pair.token0.name} ({pair.token0.symbol})</h3>
              <p className="text-sm text-gray-400 mb-1">合约地址: <span className="text-orange-400">{pair.token0.id}</span></p>
              <p className="text-sm text-gray-400">小数位: <span className="text-orange-400">{pair.token0.decimals}</span></p>
            </div>
            <div className="bg-gradient-to-r from-yellow-500/10 to-orange-500/10 rounded-lg p-4 border border-yellow-500/20">
              <h3 className="font-medium mb-3 text-yellow-300">{pair.token1.name} ({pair.token1.symbol})</h3>
              <p className="text-sm text-gray-400 mb-1">合约地址: <span className="text-yellow-400">{pair.token1.id}</span></p>
              <p className="text-sm text-gray-400">小数位: <span className="text-yellow-400">{pair.token1.decimals}</span></p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
