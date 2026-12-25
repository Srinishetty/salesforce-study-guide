@IsTest
private class AccountTriggerHandlerTest {
    @TestSetup
    static void makeData() {
        List<Account> accs = new List<Account>();
        for (Integer i = 0; i < 200; i++) {
            accs.add(new Account(Name = 'Bulk Acc ' + i));
        }
        insert accs;
    }

    @IsTest
    static void testDefaultRatingOnInsert() {
        Test.startTest();
        Account a = new Account(Name = 'Fresh Co');
        insert a;
        Test.stopTest();

        Account saved = [SELECT Rating FROM Account WHERE Id = :a.Id];
        Assert.areEqual('Warm', saved.Rating, 'Blank rating should default to Warm');
    }

    @IsTest
    static void testBulkSetupRatings() {
        Integer warmCount = [SELECT COUNT() FROM Account WHERE Name LIKE 'Bulk Acc %' AND Rating = 'Warm'];
        Assert.areEqual(200, warmCount, 'All 200 bulk accounts should default to Warm');
    }
}
