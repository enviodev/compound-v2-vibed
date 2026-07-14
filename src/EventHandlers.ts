/*
 * Compound v2 cETH Analytics Indexer
 * Tracks TVL, liquidations, APYs, and user positions
 */
import { indexer, MarketStats, UserPosition, LiquidationEvent, InterestRateEvent, SupplyEvent, BorrowEvent, GovernanceEvent, MarketParticipation } from "envio";

// Constants for calculations
const ETH_DECIMALS = 18;
const CTOKEN_DECIMALS = 8;
const ETH_MANTISSA = BigInt(10 ** 18);
const BLOCKS_PER_DAY = 7200; // 12 seconds per block
const DAYS_PER_YEAR = 365;

// Helper function to calculate APY from rate per block
function calculateAPY(ratePerBlock: bigint): number {
  const ratePerBlockFloat = Number(ratePerBlock) / Number(ETH_MANTISSA);
  const dailyRate = ratePerBlockFloat * BLOCKS_PER_DAY;
  const apy = (Math.pow(1 + dailyRate, DAYS_PER_YEAR) - 1) * 100;
  return apy;
}

// Helper function to convert wei to ETH
function weiToEth(wei: bigint): number {
  return Number(wei) / Number(ETH_MANTISSA);
}

// Helper function to get current timestamp
function getCurrentTimestamp(): bigint {
  return BigInt(Math.floor(Date.now() / 1000));
}

// Helper function to get date string
function getDateString(timestamp: bigint): string {
  const date = new Date(Number(timestamp) * 1000);
  return date.toISOString().split('T')[0];
}

// Update market stats on any interest accrual
async function updateMarketStats(context: any, event: any) {
  let marketStats = await context.MarketStats.get("ceth_market_stats");

  if (!marketStats) {
    marketStats = {
      id: "ceth_market_stats",
      totalSupply: BigInt(0),
      totalBorrows: BigInt(0),
      totalReserves: BigInt(0),
      supplyRate: BigInt(0),
      borrowRate: BigInt(0),
      utilizationRate: 0,
      exchangeRate: BigInt(0),
      borrowIndex: BigInt(0),
      lastUpdated: BigInt(0),
      tvlUSD: 0,
      totalBorrowsUSD: 0,
    };
  }

  // Ensure all BigInt fields are properly initialized
  marketStats = {
    ...marketStats,
    totalSupply: marketStats.totalSupply || BigInt(0),
    totalBorrows: marketStats.totalBorrows || BigInt(0),
    totalReserves: marketStats.totalReserves || BigInt(0),
    supplyRate: marketStats.supplyRate || BigInt(0),
    borrowRate: marketStats.borrowRate || BigInt(0),
    exchangeRate: marketStats.exchangeRate || BigInt(0),
    borrowIndex: marketStats.borrowIndex || BigInt(0),
  };

  // Update with latest data from event
  marketStats = {
    ...marketStats,
    totalBorrows: event.params.totalBorrows || BigInt(0),
    borrowIndex: event.params.borrowIndex || BigInt(0),
    lastUpdated: getCurrentTimestamp(),
  };

  // Calculate utilization rate
  if (marketStats.totalSupply > BigInt(0)) {
    marketStats.utilizationRate = Number(marketStats.totalBorrows) / Number(marketStats.totalSupply);
  }

  // Estimate USD values (in a real implementation, you'd fetch price feeds)
  marketStats.tvlUSD = weiToEth(marketStats.totalSupply) * 2000; // Assuming $2000 ETH
  marketStats.totalBorrowsUSD = weiToEth(marketStats.totalBorrows) * 2000;

  await context.MarketStats.set(marketStats);
}

// Update user position
async function updateUserPosition(context: any, user: string, event: any) {
  let position = await context.UserPosition.get(user);

  if (!position) {
    position = {
      id: user,
      user: user,
      cTokenBalance: BigInt(0),
      underlyingBalance: BigInt(0),
      borrowBalance: BigInt(0),
      borrowIndex: BigInt(0),
      supplyBalanceUSD: 0,
      borrowBalanceUSD: 0,
      healthFactor: 0,
      isLiquidatable: false,
      lastUpdated: getCurrentTimestamp(),
    };
  }

  // Ensure all BigInt fields are properly initialized
  position = {
    ...position,
    cTokenBalance: position.cTokenBalance || BigInt(0),
    underlyingBalance: position.underlyingBalance || BigInt(0),
    borrowBalance: position.borrowBalance || BigInt(0),
    borrowIndex: position.borrowIndex || BigInt(0),
  };

  // Update based on event type
  if (event.params.minter) {
    // Mint event
    position.cTokenBalance = position.cTokenBalance + (event.params.mintTokens || BigInt(0));
    position.underlyingBalance = position.underlyingBalance + (event.params.mintAmount || BigInt(0));
  } else if (event.params.redeemer) {
    // Redeem event
    position.cTokenBalance = position.cTokenBalance - (event.params.redeemTokens || BigInt(0));
    position.underlyingBalance = position.underlyingBalance - (event.params.redeemAmount || BigInt(0));
  } else if (event.params.borrower) {
    // Borrow event
    position.borrowBalance = event.params.accountBorrows || BigInt(0);
    position.borrowIndex = event.params.borrowIndex || BigInt(0);
  }

  // Update USD values
  position.supplyBalanceUSD = weiToEth(position.underlyingBalance) * 2000;
  position.borrowBalanceUSD = weiToEth(position.borrowBalance) * 2000;
  position.lastUpdated = getCurrentTimestamp();

  // Calculate health factor (simplified)
  if (position.borrowBalanceUSD > 0) {
    position.healthFactor = position.supplyBalanceUSD / position.borrowBalanceUSD;
    position.isLiquidatable = position.healthFactor < 1.1; // 10% buffer
  }

  await context.UserPosition.set(position);
}

// CEther Event Handlers
indexer.onEvent(
  { contract: "CEther", event: "AccrueInterest" },
  async ({ event, context }) => {
  // Create interest rate event
  const interestEvent: InterestRateEvent = {
    id: `${event.chainId}_${event.block.number}_${event.logIndex}`,
    supplyRate: BigInt(0), // Would need to call contract to get current rates
    borrowRate: BigInt(0),
    borrowIndex: event.params.borrowIndex,
    totalBorrows: event.params.totalBorrows,
    blockNumber: BigInt(event.block.number),
    timestamp: BigInt(event.block.timestamp),
    transactionHash: event.block.hash,
  };

  await context.InterestRateEvent.set(interestEvent);
  await updateMarketStats(context, event);
}
);

indexer.onEvent(
  { contract: "CEther", event: "Mint" },
  async ({ event, context }) => {
  // Create supply event
  const supplyEvent: SupplyEvent = {
    id: `${event.chainId}_${event.block.number}_${event.logIndex}`,
    user: event.params.minter,
    amount: event.params.mintAmount,
    cTokens: event.params.mintTokens,
    blockNumber: BigInt(event.block.number),
    timestamp: BigInt(event.block.timestamp),
    transactionHash: event.block.hash,
    amountUSD: weiToEth(event.params.mintAmount) * 2000,
    eventType: "Mint",
  };

  await context.SupplyEvent.set(supplyEvent);
  await updateUserPosition(context, event.params.minter, event);
}
);

indexer.onEvent(
  { contract: "CEther", event: "Redeem" },
  async ({ event, context }) => {
  // Create supply event (redeem)
  const supplyEvent: SupplyEvent = {
    id: `${event.chainId}_${event.block.number}_${event.logIndex}`,
    user: event.params.redeemer,
    amount: event.params.redeemAmount,
    cTokens: event.params.redeemTokens,
    blockNumber: BigInt(event.block.number),
    timestamp: BigInt(event.block.timestamp),
    transactionHash: event.block.hash,
    amountUSD: weiToEth(event.params.redeemAmount) * 2000,
    eventType: "Redeem",
  };

  await context.SupplyEvent.set(supplyEvent);
  await updateUserPosition(context, event.params.redeemer, event);
}
);

indexer.onEvent(
  { contract: "CEther", event: "Borrow" },
  async ({ event, context }) => {
  // Create borrow event
  const borrowEvent: BorrowEvent = {
    id: `${event.chainId}_${event.block.number}_${event.logIndex}`,
    user: event.params.borrower,
    amount: event.params.borrowAmount,
    accountBorrows: event.params.accountBorrows,
    totalBorrows: event.params.totalBorrows,
    blockNumber: BigInt(event.block.number),
    timestamp: BigInt(event.block.timestamp),
    transactionHash: event.block.hash,
    amountUSD: weiToEth(event.params.borrowAmount) * 2000,
    eventType: "Borrow",
  };

  await context.BorrowEvent.set(borrowEvent);
  await updateUserPosition(context, event.params.borrower, event);
}
);

indexer.onEvent(
  { contract: "CEther", event: "RepayBorrow" },
  async ({ event, context }) => {
  // Create borrow event (repay)
  const borrowEvent: BorrowEvent = {
    id: `${event.chainId}_${event.block.number}_${event.logIndex}`,
    user: event.params.borrower,
    amount: event.params.repayAmount,
    accountBorrows: event.params.accountBorrows,
    totalBorrows: event.params.totalBorrows,
    blockNumber: BigInt(event.block.number),
    timestamp: BigInt(event.block.timestamp),
    transactionHash: event.block.hash,
    amountUSD: weiToEth(event.params.repayAmount) * 2000,
    eventType: "Repay",
  };

  await context.BorrowEvent.set(borrowEvent);
  await updateUserPosition(context, event.params.borrower, event);
}
);

indexer.onEvent(
  { contract: "CEther", event: "LiquidateBorrow" },
  async ({ event, context }) => {
  // Create liquidation event
  const liquidationEvent: LiquidationEvent = {
    id: `${event.chainId}_${event.block.number}_${event.logIndex}`,
    liquidator: event.params.liquidator,
    borrower: event.params.borrower,
    repayAmount: event.params.repayAmount,
    cTokenCollateral: event.params.cTokenCollateral,
    seizeTokens: event.params.seizeTokens,
    blockNumber: BigInt(event.block.number),
    timestamp: BigInt(event.block.timestamp),
    transactionHash: event.block.hash,
    repayAmountUSD: weiToEth(event.params.repayAmount) * 2000,
    seizeTokensUSD: weiToEth(event.params.seizeTokens) * 2000,
  };

  await context.LiquidationEvent.set(liquidationEvent);
}
);

// Comptroller Event Handlers
indexer.onEvent(
  { contract: "Comptroller", event: "MarketEntered" },
  async ({ event, context }) => {
  const participation: MarketParticipation = {
    id: `${event.chainId}_${event.block.number}_${event.logIndex}`,
    user: event.params.account,
    cToken: event.params.cToken,
    participationType: "Enter",
    blockNumber: BigInt(event.block.number),
    timestamp: BigInt(event.block.timestamp),
    transactionHash: event.block.hash,
  };

  await context.MarketParticipation.set(participation);
}
);

indexer.onEvent(
  { contract: "Comptroller", event: "MarketExited" },
  async ({ event, context }) => {
  const participation: MarketParticipation = {
    id: `${event.chainId}_${event.block.number}_${event.logIndex}`,
    user: event.params.account,
    cToken: event.params.cToken,
    participationType: "Exit",
    blockNumber: BigInt(event.block.number),
    timestamp: BigInt(event.block.timestamp),
    transactionHash: event.block.hash,
  };

  await context.MarketParticipation.set(participation);
}
);

indexer.onEvent(
  { contract: "Comptroller", event: "MarketListed" },
  async ({ event, context }) => {
  const governanceEvent: GovernanceEvent = {
    id: `${event.chainId}_${event.block.number}_${event.logIndex}`,
    eventType: "MarketListed",
    oldValue: "",
    newValue: event.params.cToken,
    blockNumber: BigInt(event.block.number),
    timestamp: BigInt(event.block.timestamp),
    transactionHash: event.block.hash,
  };

  await context.GovernanceEvent.set(governanceEvent);
}
);
