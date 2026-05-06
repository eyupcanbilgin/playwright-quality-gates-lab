import { demoRecipient } from '../fixtures/test-data';
import type { TransferRequest } from '../../src/server/types/domain';

export function createTransferData(overrides: Partial<TransferRequest> = {}): TransferRequest {
  return {
    recipientAccountNo: demoRecipient.accountNo,
    amount: 250,
    description: 'QA automation transfer',
    ...overrides,
  };
}
