public with sharing class SyncAccountsQueueable implements Queueable, Database.AllowsCallouts {
    private List<Id> accountIds;
    public SyncAccountsQueueable(List<Id> accountIds) {
        this.accountIds = accountIds;
    }

    public void execute(QueueableContext ctx) {
        System.attachFinalizer(new SyncRetryFinalizer(this.accountIds));
        List<Account> accs = [SELECT Id, Name FROM Account WHERE Id IN :this.accountIds WITH USER_MODE];
        System.debug('Queueable synced ' + accs.size() + ' account(s).');
    }
}
