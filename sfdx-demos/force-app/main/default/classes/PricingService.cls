public with sharing class PricingService {
    private final Decimal taxRate;
    public static final Decimal DEFAULT_TAX = 0.18;

    public PricingService(Decimal taxRate) {
        this.taxRate = (taxRate == null) ? DEFAULT_TAX : taxRate;
    }

    public Decimal calculateTotal(Decimal subtotal) {
        return (subtotal * (1 + this.taxRate)).setScale(2);
    }

    public static Decimal getDiscountRate(String tier) {
        switch on tier?.toUpperCase() {
            when 'PLATINUM', 'ENTERPRISE' { return 0.20; }
            when 'GOLD'                   { return 0.10; }
            when else                     { return 0.00; }
        }
    }
}
