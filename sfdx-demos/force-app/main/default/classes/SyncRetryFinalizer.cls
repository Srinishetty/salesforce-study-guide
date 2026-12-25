public with sharing class SyncRetryFinalizer implements Finalizer {
    private List<Id> accountIds;
    public SyncRetryFinalizer(List<Id> ids) {
        this.accountIds = ids;
    }

    public void execute(FinalizerContext ctx) {
        if (ctx.getResult() == ParentJobResult.UNHANDLED_EXCEPTION) {
            System.debug(LoggingLevel.ERROR, 'Job failed: ' + ctx.getException().getMessage());
        } else {
            System.debug('Finalizer completed cleanly for ' + this.accountIds.size() + ' account(s).');
        }
    }
}
