public with sharing class AccountTriggerHandler {
    private static Set<Id> processedIds = new Set<Id>();

    public static void run(System.TriggerOperation op, List<Account> newList, Map<Id, Account> oldMap) {
        switch on op {
            when BEFORE_INSERT { handleBeforeInsert(newList); }
            when AFTER_UPDATE  { handleAfterUpdate(newList, oldMap); }
        }
    }

    private static void handleBeforeInsert(List<Account> newList) {
        for (Account acc : newList) {
            if (String.isBlank(acc.Rating)) {
                acc.Rating = 'Warm';
            }
        }
    }

    private static void handleAfterUpdate(List<Account> newList, Map<Id, Account> oldMap) {
        Set<Id> changedAccIds = new Set<Id>();
        for (Account acc : newList) {
            Account oldAcc = oldMap.get(acc.Id);
            if (acc.OwnerId != oldAcc.OwnerId && !processedIds.contains(acc.Id)) {
                changedAccIds.add(acc.Id);
                processedIds.add(acc.Id);
            }
        }
        if (changedAccIds.isEmpty()) return;

        List<Contact> consToUpdate = [
            SELECT Id, OwnerId, AccountId FROM Contact WHERE AccountId IN :changedAccIds WITH USER_MODE
        ];
        Map<Id, Account> newMap = new Map<Id, Account>(newList);
        for (Contact c : consToUpdate) {
            c.OwnerId = newMap.get(c.AccountId).OwnerId;
        }
        if (!consToUpdate.isEmpty()) update as user consToUpdate;
    }
}
