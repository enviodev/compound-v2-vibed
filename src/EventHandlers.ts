/*
 * Please refer to https://docs.envio.dev for a thorough guide on all Envio indexer features
 */
import {
  CEther,
  CEther_AccrueInterest,
  CEther_Approval,
  CEther_Borrow,
  CEther_LiquidateBorrow,
  CEther_Mint,
  CEther_NewAdmin,
  CEther_NewComptroller,
  CEther_NewMarketInterestRateModel,
  CEther_NewPendingAdmin,
  CEther_NewReserveFactor,
  CEther_Redeem,
  CEther_RepayBorrow,
  CEther_ReservesReduced,
  CEther_Transfer,
} from "generated";

CEther.AccrueInterest.handler(async ({ event, context }) => {
  const entity: CEther_AccrueInterest = {
    id: `${event.chainId}_${event.block.number}_${event.logIndex}`,
    interestAccumulated: event.params.interestAccumulated,
    borrowIndex: event.params.borrowIndex,
    totalBorrows: event.params.totalBorrows,
  };

  context.CEther_AccrueInterest.set(entity);
});

CEther.Approval.handler(async ({ event, context }) => {
  const entity: CEther_Approval = {
    id: `${event.chainId}_${event.block.number}_${event.logIndex}`,
    owner: event.params.owner,
    spender: event.params.spender,
    amount: event.params.amount,
  };

  context.CEther_Approval.set(entity);
});

CEther.Borrow.handler(async ({ event, context }) => {
  const entity: CEther_Borrow = {
    id: `${event.chainId}_${event.block.number}_${event.logIndex}`,
    borrower: event.params.borrower,
    borrowAmount: event.params.borrowAmount,
    accountBorrows: event.params.accountBorrows,
    totalBorrows: event.params.totalBorrows,
  };

  context.CEther_Borrow.set(entity);
});

CEther.LiquidateBorrow.handler(async ({ event, context }) => {
  const entity: CEther_LiquidateBorrow = {
    id: `${event.chainId}_${event.block.number}_${event.logIndex}`,
    liquidator: event.params.liquidator,
    borrower: event.params.borrower,
    repayAmount: event.params.repayAmount,
    cTokenCollateral: event.params.cTokenCollateral,
    seizeTokens: event.params.seizeTokens,
  };

  context.CEther_LiquidateBorrow.set(entity);
});

CEther.Mint.handler(async ({ event, context }) => {
  const entity: CEther_Mint = {
    id: `${event.chainId}_${event.block.number}_${event.logIndex}`,
    minter: event.params.minter,
    mintAmount: event.params.mintAmount,
    mintTokens: event.params.mintTokens,
  };

  context.CEther_Mint.set(entity);
});

CEther.NewAdmin.handler(async ({ event, context }) => {
  const entity: CEther_NewAdmin = {
    id: `${event.chainId}_${event.block.number}_${event.logIndex}`,
    oldAdmin: event.params.oldAdmin,
    newAdmin: event.params.newAdmin,
  };

  context.CEther_NewAdmin.set(entity);
});

CEther.NewComptroller.handler(async ({ event, context }) => {
  const entity: CEther_NewComptroller = {
    id: `${event.chainId}_${event.block.number}_${event.logIndex}`,
    oldComptroller: event.params.oldComptroller,
    newComptroller: event.params.newComptroller,
  };

  context.CEther_NewComptroller.set(entity);
});

CEther.NewMarketInterestRateModel.handler(async ({ event, context }) => {
  const entity: CEther_NewMarketInterestRateModel = {
    id: `${event.chainId}_${event.block.number}_${event.logIndex}`,
    oldInterestRateModel: event.params.oldInterestRateModel,
    newInterestRateModel: event.params.newInterestRateModel,
  };

  context.CEther_NewMarketInterestRateModel.set(entity);
});

CEther.NewPendingAdmin.handler(async ({ event, context }) => {
  const entity: CEther_NewPendingAdmin = {
    id: `${event.chainId}_${event.block.number}_${event.logIndex}`,
    oldPendingAdmin: event.params.oldPendingAdmin,
    newPendingAdmin: event.params.newPendingAdmin,
  };

  context.CEther_NewPendingAdmin.set(entity);
});

CEther.NewReserveFactor.handler(async ({ event, context }) => {
  const entity: CEther_NewReserveFactor = {
    id: `${event.chainId}_${event.block.number}_${event.logIndex}`,
    oldReserveFactorMantissa: event.params.oldReserveFactorMantissa,
    newReserveFactorMantissa: event.params.newReserveFactorMantissa,
  };

  context.CEther_NewReserveFactor.set(entity);
});

CEther.Redeem.handler(async ({ event, context }) => {
  const entity: CEther_Redeem = {
    id: `${event.chainId}_${event.block.number}_${event.logIndex}`,
    redeemer: event.params.redeemer,
    redeemAmount: event.params.redeemAmount,
    redeemTokens: event.params.redeemTokens,
  };

  context.CEther_Redeem.set(entity);
});

CEther.RepayBorrow.handler(async ({ event, context }) => {
  const entity: CEther_RepayBorrow = {
    id: `${event.chainId}_${event.block.number}_${event.logIndex}`,
    payer: event.params.payer,
    borrower: event.params.borrower,
    repayAmount: event.params.repayAmount,
    accountBorrows: event.params.accountBorrows,
    totalBorrows: event.params.totalBorrows,
  };

  context.CEther_RepayBorrow.set(entity);
});

CEther.ReservesReduced.handler(async ({ event, context }) => {
  const entity: CEther_ReservesReduced = {
    id: `${event.chainId}_${event.block.number}_${event.logIndex}`,
    admin: event.params.admin,
    reduceAmount: event.params.reduceAmount,
    newTotalReserves: event.params.newTotalReserves,
  };

  context.CEther_ReservesReduced.set(entity);
});

CEther.Transfer.handler(async ({ event, context }) => {
  const entity: CEther_Transfer = {
    id: `${event.chainId}_${event.block.number}_${event.logIndex}`,
    from: event.params.from,
    to: event.params.to,
    amount: event.params.amount,
  };

  context.CEther_Transfer.set(entity);
});
