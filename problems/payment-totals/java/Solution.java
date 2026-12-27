import java.util.List;

class Solution {
    sealed interface PaymentEvent {}

    record Charge(String id, long amountCents) implements PaymentEvent {}

    record Refund(String chargeId, long amountCents) implements PaymentEvent {}

    record Failure(String id, long amountCents, String reason) implements PaymentEvent {}

    record PaymentTotals(long received, long refunded, int failed) {}

    static PaymentTotals totalPayments(List<PaymentEvent> events) {
        long received = 0;
        long refunded = 0;
        int failed = 0;

        for (var event : events) {
            switch (event) {
                case Charge charge -> received += charge.amountCents();
                case Refund refund -> refunded += refund.amountCents();
                case Failure _ -> failed++;
            }
        }
        return new PaymentTotals(received, refunded, failed);
    }
}
