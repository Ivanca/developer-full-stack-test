/**
 * Method decorator that logs the execution time of the decorated method.
 * Usage: @timingDecorator on any async or sync class method.
 */
export function timingDecorator(
  _target: object,
  propertyKey: string,
  descriptor: PropertyDescriptor
): PropertyDescriptor {
  const originalMethod = descriptor.value;

  descriptor.value = async function (...args: unknown[]) {
    const start = Date.now();
    try {
      const result = await originalMethod.apply(this, args);
      const elapsed = Date.now() - start;
      console.log(`[TimingDecorator] ${propertyKey} executed in ${elapsed}ms`);
      return result;
    } catch (error) {
      const elapsed = Date.now() - start;
      console.error(`[TimingDecorator] ${propertyKey} failed after ${elapsed}ms`);
      throw error;
    }
  };

  return descriptor;
}
