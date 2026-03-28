export class EventBus {
  private current = new Map<string, unknown[]>();
  private previous = new Map<string, unknown[]>();

  emit<T>(type: string, event: T): void {
    if (!this.current.has(type)) {
      this.current.set(type, []);
    }
    this.current.get(type)!.push(event);
  }

  read<T>(type: string): T[] {
    const curr = (this.current.get(type) ?? []) as T[];
    const prev = (this.previous.get(type) ?? []) as T[];
    return [...prev, ...curr];
  }

  has(type: string): boolean {
    return this.read(type).length > 0;
  }

  flush(): void {
    this.previous = this.current;
    this.current = new Map();
  }
}
