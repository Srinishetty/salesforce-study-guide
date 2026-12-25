public with sharing class ArchiveStaleLeadsBatch implements Database.Batchable<SObject>, Database.Stateful, Schedulable {
    private Integer processedCount = 0;

    public Database.QueryLocator start(Database.BatchableContext bc) {
        return Database.getQueryLocator('SELECT Id, Status FROM Lead LIMIT 10');
    }

    public void execute(Database.BatchableContext bc, List<Lead> scope) {
        processedCount += scope.size();
        System.debug('Processed chunk of ' + scope.size() + ' lead(s).');
    }

    public void finish(Database.BatchableContext bc) {
        System.debug('Total processed leads: ' + processedCount);
    }

    public void execute(SchedulableContext sc) {
        Database.executeBatch(new ArchiveStaleLeadsBatch(), 200);
    }
}
