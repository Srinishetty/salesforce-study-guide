public with sharing class OrderApprovalService {
    public class InsufficientCreditException extends Exception {}

    public static void approveOrder(Decimal orderTotal, Decimal creditLimit) {
        try {
            if (orderTotal > creditLimit) {
                throw new InsufficientCreditException('Order exceeds credit limit by ' + (orderTotal - creditLimit));
            }
            System.debug('Order approved for amount: ' + orderTotal);
        } catch (InsufficientCreditException ex) {
            System.debug(LoggingLevel.ERROR, ex.getMessage());
            throw ex;
        } finally {
            System.debug('Audit log: approval check completed.');
        }
    }
}
