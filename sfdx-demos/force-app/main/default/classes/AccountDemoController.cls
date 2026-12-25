public with sharing class AccountDemoController {
    @AuraEnabled(cacheable=true)
    public static List<Account> getAccounts(String keyword) {
        String pattern = '%' + (String.isBlank(keyword) ? '' : keyword.trim()) + '%';
        return [
            SELECT Id, Name, Industry, Rating, Phone
            FROM Account
            WHERE Name LIKE :pattern
            WITH USER_MODE
            ORDER BY Name ASC
            LIMIT 5
        ];
    }

    @AuraEnabled(cacheable=true)
    public static Account getAccount(Id accId) {
        List<Account> rows = [
            SELECT Id, Name, Industry, Rating, Phone
            FROM Account
            WHERE Id = :accId
            WITH USER_MODE
            LIMIT 1
        ];
        return rows.isEmpty() ? null : rows[0];
    }

    @AuraEnabled
    public static String updateRating(Id accId, String rating) {
        Account acc = new Account(Id = accId, Rating = rating);
        update as user acc;
        return rating;
    }
}
