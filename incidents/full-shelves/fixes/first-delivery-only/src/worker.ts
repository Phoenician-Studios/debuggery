import { messagesPerVisit } from './config.ts';
import type { Labels } from './labels.ts';
import type { Log } from './log.ts';
import type { Orders } from './orders.ts';
import type { Message, Queue } from './queue.ts';
import type { Stock } from './stock.ts';

export interface WorkerDeps {
  queue: Queue;
  orders: Orders;
  stock: Stock;
  labels: Labels;
  log: Log;
}

/** Gets new orders ready for the packers. There's always one of these running. */
export class Worker {
  private readonly deps: WorkerDeps;

  constructor(deps: WorkerDeps) {
    this.deps = deps;
  }

  async run(): Promise<never> {
    const { queue, log } = this.deps;
    while (true) {
      const messages = await queue.receive(messagesPerVisit);
      for (const { id, orderId, delivery } of messages) {
        log.info('message received', { message: id, order: orderId, delivery });
      }
      for (const message of messages) await this.prepare(message);
    }
  }

  private async prepare(message: Message): Promise<void> {
    const { queue, orders, stock, labels, log } = this.deps;
    const order = orders.get(message.orderId);

    if (message.delivery === 1) stock.take(order.tea, order.boxes);
    await labels.make(order);

    await queue.confirm(message.id);
    log.info('message confirmed', { message: message.id, order: order.id });
  }
}
