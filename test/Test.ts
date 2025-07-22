import assert from "assert";
import { 
  TestHelpers,
  CEther_AccrueInterest
} from "generated";
const { MockDb, CEther } = TestHelpers;

describe("CEther contract AccrueInterest event tests", () => {
  // Create mock db
  const mockDb = MockDb.createMockDb();

  // Creating mock for CEther contract AccrueInterest event
  const event = CEther.AccrueInterest.createMockEvent({/* It mocks event fields with default values. You can overwrite them if you need */});

  it("CEther_AccrueInterest is created correctly", async () => {
    // Processing the event
    const mockDbUpdated = await CEther.AccrueInterest.processEvent({
      event,
      mockDb,
    });

    // Getting the actual entity from the mock database
    let actualCEtherAccrueInterest = mockDbUpdated.entities.CEther_AccrueInterest.get(
      `${event.chainId}_${event.block.number}_${event.logIndex}`
    );

    // Creating the expected entity
    const expectedCEtherAccrueInterest: CEther_AccrueInterest = {
      id: `${event.chainId}_${event.block.number}_${event.logIndex}`,
      interestAccumulated: event.params.interestAccumulated,
      borrowIndex: event.params.borrowIndex,
      totalBorrows: event.params.totalBorrows,
    };
    // Asserting that the entity in the mock database is the same as the expected entity
    assert.deepEqual(actualCEtherAccrueInterest, expectedCEtherAccrueInterest, "Actual CEtherAccrueInterest should be the same as the expectedCEtherAccrueInterest");
  });
});
