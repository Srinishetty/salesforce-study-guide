public with sharing class OpportunitySelector {
    public static List<Opportunity> getByIds(Set<Id> ids) {
        return [
            SELECT Id, Name, StageName, Amount, CloseDate, Account.Name
            FROM Opportunity
            WHERE Id IN :ids
            WITH USER_MODE
        ];
    }

    public static List<Opportunity> getOpenByAccount(Id accountId) {
        return [
            SELECT Id, Name, Amount, StageName
            FROM Opportunity
            WHERE AccountId = :accountId
            AND IsClosed = false
            WITH USER_MODE
            ORDER BY CloseDate ASC
        ];
    }
}
